import UIKit

/// One tank on all your devices, if you asked for it. Her books lie in your own iCloud as one letter, in the key-value store that every app may
/// have there: one megabyte, no server of ours, and nobody else can read it. What is in the letter, and whose books hold, is worked out in the
/// page (src/far.js). This only carries it.
final class Cloud {
    static let shared = Cloud()

    private let store = NSUbiquitousKeyValueStore.default
    private let key = "tank"
    private var told: Data?                  // what the page knows of already

    /// The switch in the page, on this device.
    private(set) var on: Bool {
        get { UserDefaults.standard.bool(forKey: "far") }
        set { UserDefaults.standard.set(newValue, forKey: "far") }
    }

    /// A name for this device that only its own devices see.
    private let me: String = {
        if let id = UserDefaults.standard.string(forKey: "far-me") { return id }
        let id = String(UUID().uuidString.prefix(8))
        UserDefaults.standard.set(id, forKey: "far-me")
        return id
    }()

    private init() {
        #if DEBUG
        // a fresh start in a test is one without a tank from last time in it
        if UserDefaults.standard.bool(forKey: "Fresh") { UserDefaults.standard.removeObject(forKey: "far"); store.removeObject(forKey: key) }
        #endif
        NotificationCenter.default.addObserver(self, selector: #selector(changed(_:)), name: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: store)
        store.synchronize()
    }

    private var device: String { ProcessInfo.processInfo.isiOSAppOnMac ? "Mac" : UIDevice.current.userInterfaceIdiom == .pad ? "iPad" : "iPhone" }

    #if DEBUG
    /// `-Far <path>`: a simulator has no iCloud, so a file plays it (ios/tools/walk.py).
    private static let file = UserDefaults.standard.string(forKey: "Far").map { URL(fileURLWithPath: $0) }
    #endif

    private var lies: Data? {
        #if DEBUG
        if let f = Self.file { return try? Data(contentsOf: f) }
        #endif
        return store.data(forKey: key)
    }

    private func lay(_ d: Data?) {
        told = d
        #if DEBUG
        if let f = Self.file { if let d { try? d.write(to: f, options: .atomic) } else { try? FileManager.default.removeItem(at: f) }; return }
        #endif
        if let d { store.set(d, forKey: key) } else { store.removeObject(forKey: key) }
        store.synchronize()
    }

    private func read(_ d: Data?) -> String? { d.flatMap { try? ($0 as NSData).decompressed(using: .zlib) as Data }.flatMap { String(data: $0, encoding: .utf8) } }

    /// What the page is told before it starts.
    func hello() -> [String: Any] {
        told = lies
        return ["on": on, "letter": read(told) ?? "", "id": me, "device": device]
    }

    /// The switch in the page.
    func turn(_ want: Bool) { on = want; look() }

    /// The page has written a letter, or wants there to be none.
    func put(_ text: String?) {
        guard let text else { lay(nil); return }
        guard on, let d = try? (Data(text.utf8) as NSData).compressed(using: .zlib) as Data else { return }
        guard d.count < 1_000_000 else { Tank.shared.say("window.JAWZ && JAWZ.big && JAWZ.big()"); return }
        lay(d)
    }

    /// The app is in front again: has anything come in the meantime?
    func look() { store.synchronize(); tell() }

    private func tell() {
        guard let d = lies, d != told, let text = read(d) else { return }
        told = d
        Tank.shared.bring(text)
    }

    /// Another device has written, or there is no room left. This arrives on a thread of its own.
    @objc nonisolated private func changed(_ n: Notification) {
        let full = n.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int == NSUbiquitousKeyValueStoreQuotaViolationChange
        DispatchQueue.main.async { if full { Tank.shared.say("window.JAWZ && JAWZ.big && JAWZ.big()") } else { self.tell() } }
    }
}
