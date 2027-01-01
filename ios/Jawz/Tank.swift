import AVFAudio
import SwiftUI
import WebKit
import WidgetKit

struct TankView: UIViewRepresentable {
    func makeUIView(context: Context) -> UIView { Tank.shared.open(); return Tank.shared.box }
    func updateUIView(_ view: UIView, context: Context) {}
}

/// What the page stands in on the device. Once it is in a window, a television can be offered something (Tv.swift).
final class Case: UIView {
    override func didMoveToWindow() { super.didMoveToWindow(); if let w = window { DispatchQueue.main.async { Tv.shared.offer(w.rootViewController) } } }
}

/// Tells the page when the notch and the home bar are somewhere else.
final class Web: WKWebView {
    override func safeAreaInsetsDidChange() {
        super.safeAreaInsetsDidChange()
        evaluateJavaScript("dispatchEvent(new Event('resize'))", completionHandler: nil)
    }
}

/// The page in its web view, and what the page asks of the app (src/host.js): a file to keep her in, a knock in the hand, the share sheet,
/// reminders, and a screen that stays lit while she is being watched.
final class Tank: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    static let shared = Tank()

    let box: UIView = Case()
    private(set) var web: Web?
    private let hand = Hand()
    private var stops: [Date] = []
    private var guest: [String: String] = [:]

    private override init() {
        super.init()
        let on = NotificationCenter.default
        on.addObserver(self, selector: #selector(route(_:)), name: AVAudioSession.routeChangeNotification, object: nil)
        on.addObserver(self, selector: #selector(reset(_:)), name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
    }

    func open(plainly: Bool = false) {
        web?.removeFromSuperview()
        box.backgroundColor = UIColor(named: "Dark")
        let set = WKWebViewConfiguration()
        set.setURLSchemeHandler(Files(), forURLScheme: Files.scheme)
        set.allowsInlineMediaPlayback = true
        set.mediaTypesRequiringUserActionForPlayback = []
        set.userContentController.add(self, name: "jawz")
        set.userContentController.addScriptMessageHandler(Box.shared, contentWorld: .page, name: "jawzbox")
        let v = Web(frame: box.bounds, configuration: set)
        v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        v.isOpaque = false
        v.backgroundColor = UIColor(named: "Dark")
        v.scrollView.backgroundColor = v.backgroundColor
        v.scrollView.bounces = false
        v.scrollView.isScrollEnabled = false                     // the menus inside the page scroll by themselves
        v.scrollView.scrollsToTop = false
        v.scrollView.contentInsetAdjustmentBehavior = .never     // the page reads the safe area itself
        if #available(iOS 26.0, *) { for e in [v.scrollView.topEdgeEffect, v.scrollView.bottomEdgeEffect] { e.isHidden = true } }     // and nothing is laid over its edges
        v.allowsLinkPreview = false
        v.navigationDelegate = self
        v.uiDelegate = self
        #if DEBUG
        v.isInspectable = true
        #endif
        web = v
        place()
        var first = "window.JAWZ = \(greeting());"
        #if DEBUG
        first += SelfCheck.listen; SelfCheck.opened += 1
        #endif
        set.userContentController.addUserScript(WKUserScript(source: first, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        var c = URLComponents(url: Files.home, resolvingAgainstBaseURL: false)!
        c.query = plainly ? "plain" : nil
        v.load(URLRequest(url: c.url!))
    }

    /// Where the page stands: on the device, or on a television. There it is laid out as if it were 720 points high, so that what is written on it can be read from the sofa.
    func place() {
        guard let web else { return }
        let home = Tv.shared.room ?? box
        web.frame = home.bounds
        home.insertSubview(web, at: 0)
        web.pageZoom = Tv.shared.room == nil ? 1 : max(1, home.bounds.height / 720)
    }

    /// What the page is told before it starts: her books among it.
    private func greeting() -> String {
        let info = Bundle.main.infoDictionary ?? [:]
        let version = "\(info["CFBundleShortVersionString"] ?? "?") (\(info["CFBundleVersion"] ?? "?"))"
        var hello: [String: Any] = ["version": version, "kept": Kept.shared.all, "nudge": Nudge.shared.on, "stops": stops.count, "far": Cloud.shared.hello(), "box": true]
        hello["screen"] = Tv.shared.state
        if let s = Tv.shared.size { hello["tv"] = s }
        guard let data = try? JSONSerialization.data(withJSONObject: hello) else { return "{}" }
        return String(decoding: data, as: UTF8.self)
    }

    /// The app is about to be out of sight, or gone. iOS gives it a few seconds for this.
    func down() {
        guard let web else { return }
        let app = UIApplication.shared
        var task = UIBackgroundTaskIdentifier.invalid
        let done = { if task != .invalid { app.endBackgroundTask(task); task = .invalid } }
        task = app.beginBackgroundTask(expirationHandler: done)
        web.evaluateJavaScript("window.app && app.down && app.down(); 1") { _, _ in Kept.shared.settle(); done() }
    }

    /// In front again, after another app, a call or no more than the control center. iOS may have taken the sound away meanwhile, and the web view
    /// does not always get it back or notice (WebKit bugs 263627, 276687, 283419), so the page stops its sound and starts it again.
    func up(lost: Bool = false) { say("window.app && app.up && app.up(\(lost)); 1") }

    /// The same when earphones come or go, and when iOS has restarted everything that has to do with sound. These arrive on a thread of their own.
    @objc nonisolated private func route(_ n: Notification) {
        let why = (n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt).flatMap { AVAudioSession.RouteChangeReason(rawValue: $0) }
        guard why == .newDeviceAvailable || why == .oldDeviceUnavailable else { return }
        Task { @MainActor in try? await Task.sleep(nanoseconds: 400_000_000); Tank.shared.up() }
    }
    @objc nonisolated private func reset(_ n: Notification) { Task { @MainActor in Tank.shared.up(lost: true) } }

    /// What the app is opened with: a friend's shark, sent as a link (amityisland://shark/<letters>), a gate to a friend's tank (amityisland://next/<letters>),
    /// or the code that a browser of yours shows (amityisland://pair/<letters>). The page may still be on its way. Then it asks for it once it is there.
    func visit(_ url: URL) {
        let code = url.lastPathComponent
        guard let what = url.host, ["shark", "pair", "next"].contains(what), code.count < 400, !code.isEmpty, code.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-" || $0 == "_") }) else { return }
        guest = [what: code]
        web?.evaluateJavaScript("window.ready && window.JAWZ && JAWZ.opened ? (JAWZ.opened({ \(what): '\(code)' }), true) : false") { taken, _ in if taken as? Bool == true { self.guest = [:] } }
    }

    func opened() -> [String: String] { defer { guest = [:] }; return guest }

    func say(_ script: String) { web?.evaluateJavaScript(script, completionHandler: nil) }

    /// A letter from another device of yours. The page may still be on its way: then it finds it where it looks for the first one.
    func bring(_ letter: String) {
        web?.callAsyncJavaScript("if (window.JAWZ) { if (JAWZ.came) JAWZ.came(text); else JAWZ.far.letter = text }", arguments: ["text": letter], in: nil, in: .page)
    }

    // MARK: what the page asks

    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let m = message.body as? [String: Any], let what = m["t"] as? String else { return }
        switch what {
        case "feel": if let k = m["k"] as? String { hand.knock(k) }
        case "keep": if let k = m["k"] as? String { Kept.shared.put(k, m["v"] as? String) }
        case "awake": UIApplication.shared.isIdleTimerDisabled = m["on"] as? Bool ?? false
        case "file": if let n = m["name"] as? String, let d = m["d"] as? String { share(d, as: n) }
        case "nudge":
            let want = m["on"] as? Bool ?? false
            Task { @MainActor in let on = await Nudge.shared.ask(want); say("window.JAWZ && JAWZ.nudged && JAWZ.nudged(\(on))") }
        case "nudges": Nudge.shared.set(m["list"] as? [[String: Any]] ?? [])
        case "tv": if let d = m["d"] as? String { Tv.shared.show(d) }
        case "tv-on": Tv.shared.want(m["on"] as? Bool ?? false)
        case "fin": if let d = m["d"] as? String, Note.write(d) == errSecSuccess { WidgetCenter.shared.reloadAllTimelines() }
        case "link": if let u = (m["url"] as? String).flatMap(URL.init(string:)), u.host == "linglab.org" { offer([m["text"] as? String ?? "", u]) }
        case "meet-on": if let c = m["code"] as? String { Meet.shared.on(code: c, name: m["name"] as? String ?? "") }
        case "meet-off": Meet.shared.off()
        case "meet-took": Meet.shared.took()
        case "far": Cloud.shared.turn(m["on"] as? Bool ?? false)
        case "letter": Cloud.shared.put(m["text"] as? String)
        case "anew": anew()
        case "again": again()
        default: break
        }
    }

    /// A picture, or the table of her lessons.
    private func share(_ text: String, as name: String) {
        guard let data = Data(base64Encoded: text) else { return }
        let file = FileManager.default.temporaryDirectory.appendingPathComponent(String((name as NSString).lastPathComponent.suffix(80)))
        guard (try? data.write(to: file, options: .atomic)) != nil else { return }
        offer([file])
    }

    private func offer(_ what: [Any]) {
        guard let from = box.window?.rootViewController, from.presentedViewController == nil else { return }
        let sheet = UIActivityViewController(activityItems: what, applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = box                      // an iPad hangs it from the three dots
        sheet.popoverPresentationController?.sourceRect = CGRect(x: box.bounds.maxX - 40 - box.safeAreaInsets.right, y: box.safeAreaInsets.top + 34, width: 1, height: 1)
        from.present(sheet, animated: true)
    }

    // MARK: what the web view asks

    #if DEBUG
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { SelfCheck.begin() }
    #endif

    /// A link out of the page opens in the browser.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, url.scheme == "https" { UIApplication.shared.open(url) }
        return nil
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.targetFrame == nil || action.request.url?.scheme == Files.scheme ? .allow : .cancel)
    }

    /// Tilting the device tilts the tank, once you have pressed the button for it.
    func webView(_ webView: WKWebView, requestDeviceOrientationAndMotionPermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, decisionHandler: @escaping (WKPermissionDecision) -> Void) { decisionHandler(.grant) }

    /// iOS stops the page when it runs out of memory, and now and then takes only its graphics away (the page then asks for this itself). It starts
    /// again in a new view, with her as she was last kept, and after a second time in five minutes with less in the water.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { again() }

    /// Other books are to hold from now on (src/far.js), and the page has put them in place: a new page opens with them.
    private func anew() {
        #if DEBUG
        SelfCheck.meant += 1
        #endif
        open()
    }

    private func again() {
        UIApplication.shared.isIdleTimerDisabled = false
        stops = stops.filter { $0.timeIntervalSinceNow > -300 } + [Date()]
        open(plainly: stops.count > 1)
    }
}
