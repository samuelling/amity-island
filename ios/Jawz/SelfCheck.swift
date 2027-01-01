#if DEBUG
import SwiftUI
import WebKit

/// For the simulator runs (.github/workflows/ios.yml); not part of the app people get.
/// `-Tour YES`: goes through the steps in Documents/tour.json. Each runs a bit of script in the page, writes what came of it to
/// Documents/at.json, and waits for a file `go-<n>` before the next one, so that a picture can be taken in between.
/// `-Trace YES`: keeps the state of the page in a label that the touch tests can read, and the buttons in view: a slow simulator takes longer to
/// find one than they stay when nobody touches the screen.
/// `-Fresh YES`: starts without a shark.
/// `-Do "<script>"`: a bit of script that the page runs once, as soon as it is ready.
enum SelfCheck {
    static let wanted = UserDefaults.standard.bool(forKey: "Tour"), traced = UserDefaults.standard.bool(forKey: "Trace")
    static let listen = """
    window.__log = []; for (const k of ['error', 'warn']) { const o = console[k]; console[k] = (...a) => { window.__log.push(k + ': ' + a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 1200)); o.apply(console, a); }; }
    addEventListener('error', e => window.__log.push('uncaught: ' + (e.message || (e.target && (e.target.src || e.target.href)) || e.type) + ' ' + (e.filename || '') + ':' + (e.lineno || '')), true);
    addEventListener('unhandledrejection', e => window.__log.push('promise: ' + String((e.reason && e.reason.stack) || e.reason).slice(0, 600)));
    """
    private static var wasReal = false
    private static var begun = false, errand = UserDefaults.standard.string(forKey: "Do")
    /// How often a page was opened: once, unless its graphics or its process were taken away.
    static var opened = 0
    /// And how often that was meant to be: with the books of another device (Tank.anew).
    static var meant = 0
    private static let ready = "{const t=performance.now();while(!(window.ready===true||window.fail)){if(performance.now()-t>150000)throw new Error('the page never got ready');await new Promise(r=>setTimeout(r,100))}}"

    /// Called when the page has loaded.
    static func begin() {
        if let s = errand { errand = nil; Task { @MainActor in _ = try? await run(ready + s) } }
        guard wanted, !begun else { return }
        begun = true
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let steps = (try? JSONSerialization.jsonObject(with: Data(contentsOf: docs.appendingPathComponent("tour.json")))) as? [[String: Any]] ?? []
        Task { @MainActor in
            for (n, s) in steps.enumerated() {
                let pages = opened - meant
                if s["visit"] != nil, let c = try? String(contentsOf: docs.appendingPathComponent("code"), encoding: .utf8), let u = URL(string: "amityisland://pair/" + c.trimmingCharacters(in: .whitespacesAndNewlines)) { Tank.shared.visit(u) }          // as when the camera has read a code
                if s["gone"] != nil || s["again"] != nil { try? await Task.sleep(nanoseconds: 1_500_000_000); if !wasReal { Tv.shared.pretend(s["again"] != nil) } }          // the walk switches the simulator's second screen off and on; one that is only made believe goes, and comes, from here
                wasReal = wasReal || Tv.shared.real
                if let o = s["tv"] as? String { if Tv.shared.real { Tv.shared.want(o == "on") } else { Tv.shared.pretend(o == "on") }; try? await Task.sleep(nanoseconds: 2_500_000_000) }          // a television comes or goes: the simulator's second screen if it has one, else one that is only made believe
                if let o = s["turn"] as? String { turn(o); try? await Task.sleep(nanoseconds: 1_800_000_000) }
                var came = "", tries = 0
                let t = Date()
                while true {
                    let page = opened
                    do { came = String(describing: try await run(ready + ((s["js"] as? String) ?? "")) ?? "") } catch { came = "FAILED \(error)" }
                    if came.hasPrefix("FAILED") { for _ in 0 ..< 50 where page == opened { try? await Task.sleep(nanoseconds: 200_000_000) } }   // when the graphics were taken away, the new page takes a moment to come
                    // a new page came in the middle of it, or had only just been asked for, and the empty one that stands there until then was asked instead: once more, from the start
                    if page == opened && !came.contains("no longer reachable") || tries == 3 { break }
                    tries += 1; try? await Task.sleep(nanoseconds: 2_000_000_000)
                }
                // the same again on the phone in front of the television: what the remote shows, and what it does; and a picture of what the television shows
                if let j = s["remote"] as? String, !came.hasPrefix("FAILED") {
                    let tank = came
                    for _ in 0 ... 3 {          // the remote's own page may still be on its way, too
                        do { came = tank + " | remote: " + String(describing: try await Tv.shared.remote?.callAsyncJavaScript(j, arguments: [:], in: nil, contentWorld: .page) ?? "NO REMOTE"); break } catch { came = "FAILED \(error)" }
                        if !came.contains("no longer reachable") { break }
                        try? await Task.sleep(nanoseconds: 1_500_000_000)
                    }
                }
                if s["screen"] != nil, let w = Tank.shared.web { try? await Task.sleep(nanoseconds: 800_000_000); let k = UIGraphicsImageRendererFormat(); k.scale = 1; let i: UIImage? = Tv.shared.room.map { v in UIGraphicsImageRenderer(size: v.bounds.size, format: k).image { _ in v.drawHierarchy(in: v.bounds, afterScreenUpdates: true) } }; if let d = i?.pngData() { try? d.write(to: docs.appendingPathComponent("tv-\(s["name"] ?? "").png")) }; came += " | television \(Tv.shared.real ? "real" : "made believe (there are scenes for \(UIApplication.shared.connectedScenes.map { $0.session.role.rawValue }))"), \(Int(w.bounds.width)) by \(Int(w.bounds.height)) points, picture \(i.map { "\(Int($0.size.width * $0.scale))" } ?? "none")" }
                if s["fin"] != nil, !came.hasPrefix("FAILED") { try? await Task.sleep(nanoseconds: 600_000_000); came += " | " + fins(docs) }
                let took = -t.timeIntervalSinceNow
                try? await Task.sleep(nanoseconds: UInt64((s["wait"] as? Double ?? 0.4) * 1e9))
                var log = (try? await run("const l = window.__log; window.__log = []; return l")) as? [String] ?? []
                if opened - meant != pages { log.insert("STARTED OVER: the graphics or the page were taken away (\(opened - meant - pages))", at: 0) }
                write(docs, ["n": n, "name": s["name"] ?? "", "came": came, "secs": took, "log": log])
                let go = docs.appendingPathComponent("go-\(n)").path
                for _ in 0 ..< 3000 where !FileManager.default.fileExists(atPath: go) { try? await Task.sleep(nanoseconds: 50_000_000) }
            }
            write(docs, ["n": -1, "name": "end"])
        }
    }

    @MainActor private static func run(_ js: String) async throws -> Any? { try await Tank.shared.web?.callAsyncJavaScript(js, arguments: [:], in: nil, contentWorld: .page) }

    private static func write(_ docs: URL, _ what: [String: Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: what) else { return }
        try? d.write(to: docs.appendingPathComponent("at.json"), options: .atomic)
    }

    /// What the home screen is going to show: the note that lies there, every distance in every light as the widget cuts it, and the line for the lock screen.
    @MainActor private static func fins(_ docs: URL) -> String {
        let n = Note.read(), sizes = [("small", CGSize(width: 170, height: 170)), ("medium", CGSize(width: 364, height: 170)), ("large", CGSize(width: 364, height: 382))]
        var i = 0, missing = 0
        for l in "den" { for near in [0, 1, 2, 3, nil] as [Int?] {
            let (k, size) = sizes[i % 3], look = Look(light: l, near: near, take: i % 3, flip: i % 2 == 0, side: 0.3 + 0.1 * Double(i % 5)); i += 1
            if let p = Water.picture(look, size, 2)?.pngData() { try? p.write(to: docs.appendingPathComponent("fin-\(l)\(near.map(String.init) ?? "w")-\(k).png")) } else { missing += 1 }
        } }
        for (k, near) in [("line", 2), ("round", 1)] { let r = ImageRenderer(content: FinLine(look: Look(light: "d", near: near, take: 0, flip: false, side: 0.6), round: k == "round").frame(width: k == "round" ? 72 : 160, height: 72).foregroundStyle(.white).background(.black)); r.scale = 3; if let p = r.uiImage?.pngData() { try? p.write(to: docs.appendingPathComponent("fin-\(k).png")) } else { missing += 1 } }
        let next = (0 ..< 9).map { Water.name(Look(at: Date(timeIntervalSinceNow: Double($0) * 10_800), note: n)) }.joined(separator: " ")
        return "note \(n.map { "here \($0.here), hungry in \(Int($0.hungry - $0.at)) s, thin in \(Int($0.thin - $0.at)) s, light \($0.light.prefix(48))" } ?? "MISSING"), pictures missing \(missing), every three hours: \(next)"
    }

    @MainActor private static func turn(_ way: String) {
        guard let scene = Tank.shared.box.window?.windowScene else { return }
        scene.requestGeometryUpdate(.iOS(interfaceOrientations: way == "side" ? .landscapeRight : .portrait)) { print("turn:", $0) }
    }
}

/// The state of the page, written where a touch test can read it and nobody can see it.
struct StateLabel: View {
    @State private var text = "{}"
    private let beat = Timer.publish(every: 0.15, on: .main, in: .common).autoconnect()
    private let ask = """
    window.ready && window.app && app.care ? (app.awake = true, JSON.stringify({ sec: document.body.dataset.sec || '', shut: document.body.classList.contains('shut'), pet: app.care.pet ? app.care.pet.s.name : '', fed: app.care.pet ? app.care.pet.s.fed : 0, az: app.cam.want.az, dist: app.cam.want.dist, t: app.sim.time, sound: app.snd.cx ? app.snd.cx.state : '', clock: app.snd.cx ? app.snd.cx.currentTime : 0, nudge: !!JAWZ.nudge, w: innerWidth, h: innerHeight, y: scrollY + (window.visualViewport ? visualViewport.offsetTop : 0), log: window.__log.length, game: app.care.games.kind + (app.care.games.end ? ' over' : ''), leg: app.care.games.g ? (app.care.games.g.next || 0) : 0, push: !!app.care.games.push, film: (o => o.on ? o.q.end && o.q.end.isConnected ? 'the end' : o.line ? o.line.k : 'on' : o.root ? 'offer' : '')(app.care.tour), want: !!(app.care.tour.want_ && !app.care.tour.iris), sign: !!(app.care.tour.on && app.care.tour.q.pad.classList.contains('on')), her: (app.cam.where(app.sim.st.p, app.sim) || [0.5, 0.4]).slice(0, 2).map(v => +v.toFixed(3)), last: (window.__log.at(-1) || '').slice(0, 400) })) : '{}'
    """
    var body: some View {
        Text(text).font(.system(size: 3)).foregroundStyle(.gray.opacity(0.02)).lineLimit(1)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
            .allowsHitTesting(false).accessibilityIdentifier("state")
            .onReceive(beat) { _ in Tank.shared.web?.evaluateJavaScript(ask) { r, _ in text = r as? String ?? "{}" } }
    }
}
#endif
