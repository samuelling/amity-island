import UIKit
import WebKit

/// The tank on a television. A screen that is connected to the device, over AirPlay or by cable, gets the tank's own web view, whole, and the device gets
/// another one, with the remote in it (remote.html). What the two pages say to each other goes through here (src/tv.js, src/remote.js).
final class Tv: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
    static let shared = Tv()

    private var scene: UIWindowScene?
    private var window: UIWindow?
    private var phone: Web?
    private var permit: Any?
    private var watch: Timer?
    /// What the button behind the dots says: on the television, or back to the phone.
    private var wanted = true, there = false
    /// Where the tank is to stand while it is on a television.
    private(set) var room: UIView?
    private var dots: CGFloat = 1

    // MARK: a screen comes, and goes

    /// From iOS 27 on an app says beforehand what it would show on a screen that is connected to the device. Up to iOS 26 every screen brings a scene of its own, which shows what the device shows until somebody puts a window into it.
    func offer(_ from: UIViewController?) {
        #if compiler(>=6.4)
        if #available(iOS 27.0, *) {
            guard permit == nil, let from else { return }
            let set = UISceneConfiguration(name: nil, sessionRole: .windowExternalDisplayNonInteractive)
            set.delegateClass = TvScene.self
            permit = from.registerSceneAccessory(.externalNonInteractive(sceneConfiguration: set))
            return
        }
        #endif
        guard permit == nil else { return }
        let c = NotificationCenter.default; permit = c
        c.addObserver(self, selector: #selector(comes), name: UIScene.willConnectNotification, object: nil)
        c.addObserver(self, selector: #selector(goes), name: UIScene.didDisconnectNotification, object: nil)
        UIApplication.shared.connectedScenes.forEach(look)
    }
    private func look(_ s: UIScene) { if s.session.role == .windowExternalDisplayNonInteractive, let s = s as? UIWindowScene { came(s) } }
    @objc private func comes(_ n: Notification) { if let s = n.object as? UIScene { look(s) } }
    @objc private func goes(_ n: Notification) { if let s = n.object as? UIScene { went(s) } }

    func came(_ s: UIWindowScene) {
        guard s !== scene else { return }
        scene = s; there = true
        if wanted { begin() }
        tell()
    }

    func went(_ s: UIScene) {
        guard s === scene else { return }
        end(); scene = nil
        if wanted || permit is NotificationCenter { there = false }          // from iOS 27 on it also goes when it is not wanted
        tell()
    }

    /// The button. Without the tank on it, the television shows what the device shows, as it does with any other app.
    func want(_ on: Bool) {
        wanted = on
        #if compiler(>=6.4)
        if #available(iOS 27.0, *), let p = permit as? UISceneAccessoryRegistration {
            if !on { end() }
            p.isEnabled = on
            if on { Task { @MainActor in try? await Task.sleep(nanoseconds: 2_500_000_000); if scene == nil { there = false; tell() } } }
            tell(); return
        }
        #endif
        if on, scene != nil { begin() } else if !on { end() } else { there = false }
        tell()
    }

    // MARK: the tank goes over, and comes back

    private func begin() {
        guard room == nil, let scene else { return }
        let w = UIWindow(windowScene: scene), c = UIViewController()
        c.view.backgroundColor = .black
        w.rootViewController = c
        w.isHidden = false                       // shown, but the keys stay with the device
        window = w
        fit()
        show(in: c.view)
        watch = Timer.scheduledTimer(timeInterval: 1.5, target: self, selector: #selector(fit), userInfo: nil, repeats: true)
    }

    /// A television may change its mind about how large it is, just after it has been found as well as later. The window does not go along by itself.
    @objc private func fit() {
        guard let w = window, let s = scene?.screen else { return }
        let b = s.bounds
        guard b.width > 1, b.height > 1, w.frame != b || dots != s.scale else { return }
        w.frame = b; dots = s.scale
        w.layoutIfNeeded()
        if room != nil { Tank.shared.place(); hello() }
    }

    private func show(in v: UIView) {
        v.layoutIfNeeded()
        room = v
        let box = Tank.shared.box, set = WKWebViewConfiguration()
        set.setURLSchemeHandler(Files(), forURLScheme: Files.scheme)
        set.userContentController.add(self, name: "remote")
        let p = Web(frame: box.bounds, configuration: set)
        p.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        p.isOpaque = false; p.backgroundColor = box.backgroundColor; p.scrollView.backgroundColor = box.backgroundColor
        p.scrollView.bounces = false; p.scrollView.isScrollEnabled = false; p.scrollView.scrollsToTop = false
        p.scrollView.contentInsetAdjustmentBehavior = .never
        if #available(iOS 26.0, *) { for e in [p.scrollView.topEdgeEffect, p.scrollView.bottomEdgeEffect] { e.isHidden = true } }
        p.allowsLinkPreview = false
        p.navigationDelegate = self
        #if DEBUG
        p.isInspectable = true
        #endif
        phone = p
        box.addSubview(p)
        p.load(URLRequest(url: URL(string: "\(Files.scheme)://tank/remote.html")!))
        Tank.shared.place()
        hello()
    }

    private func end() {
        guard room != nil else { return }
        room = nil
        say(["k": "bye"])
        Tank.shared.place()
        phone?.configuration.userContentController.removeAllScriptMessageHandlers()
        phone?.removeFromSuperview(); phone = nil
        watch?.invalidate(); watch = nil
        window?.isHidden = true; window?.rootViewController = nil; window = nil
    }

    // MARK: what is said

    /// A page that has just opened wants to know where it is.
    func asked() { tell(); hello() }

    /// How large the device is, how many dots high the television, and how large everything is to be written on it: as if it were 720 points high, so that it can be read from the sofa.
    private var size: [String: Any]? { room.map { let b = Tank.shared.box.bounds; return ["w": Int(b.width), "h": Int(b.height), "px": Int($0.bounds.height * dots), "zoom": $0.bounds.height / 720] } }
    private var state: [String: Any] { ["there": there, "on": room != nil] }
    private func hello() { if let s = size { say(s.merging(["k": "hello"]) { a, _ in a }) } }
    private func tell() { say(state.merging(["k": "there"]) { a, _ in a }) }

    private func say(_ what: [String: Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: what) else { return }
        pass(String(decoding: d, as: UTF8.self))
    }
    private func pass(_ text: String) { Tank.shared.web?.callAsyncJavaScript("if (window.app && app.tv_) app.tv_(text)", arguments: ["text": text], in: nil, in: .page) }

    /// From the tank to the remote.
    func show(_ text: String) { phone?.callAsyncJavaScript("if (window.remote) remote(text)", arguments: ["text": text], in: nil, in: .page) }

    /// From the remote to the tank.
    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.webView === phone, let text = message.body as? String, text.count < 20_000 else { return }
        pass(text)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) { decisionHandler(action.request.url?.scheme == Files.scheme ? .allow : .cancel) }

    #if DEBUG
    /// For the simulator runs: a television that is only a view behind the page, as large as one.
    func pretend(_ on: Bool) {
        if !on { let v = room; end(); v?.removeFromSuperview(); there = false; tell(); return }
        guard room == nil, let w = Tank.shared.box.window else { return }
        let v = UIView(frame: CGRect(x: 0, y: 0, width: 1920, height: 1080)); v.backgroundColor = .black
        w.insertSubview(v, at: 0); dots = 1; there = true; show(in: v); tell()
    }
    var remote: WKWebView? { phone }
    var real: Bool { window != nil }
    #endif
}

/// Who looks after the television's own scene from iOS 27 on. It has one window, and nobody can touch it.
final class TvScene: UIResponder, UIWindowSceneDelegate {
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        if session.role == .windowExternalDisplayNonInteractive, let s = scene as? UIWindowScene { Tv.shared.came(s) }
    }
    func sceneDidDisconnect(_ scene: UIScene) { Tv.shared.went(scene) }
}
