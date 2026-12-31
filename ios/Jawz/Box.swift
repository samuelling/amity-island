import CryptoKit
import UIKit
import WebKit

/// The way to a browser of yours. It cannot reach your iCloud, so the letters also go through a mailbox on the internet (tools/mailbox), locked with
/// a key that only your own devices have: whoever keeps the mailbox cannot read them. What to send, and when to look, is worked out in the page
/// (src/box.js). In a browser the page also locks and carries by itself. In the app it may not, so this does it, in just the same way.
final class Box: NSObject, WKScriptMessageHandlerWithReply {
    static let shared = Box()

    private let home = URL(string: "https://amity-mailbox.samuelling.workers.dev/v1/")!
    private let net: URLSession = {
        let c = URLSessionConfiguration.ephemeral
        c.timeoutIntervalForRequest = 15
        c.requestCachePolicy = .reloadIgnoringLocalCacheData
        return URLSession(configuration: c)
    }()

    // MARK: the lock

    /// From the key come the address of the box, and what the letters in it are locked with.
    private func lock(_ key: String) -> (at: String, key: SymmetricKey) {
        let at = SHA256.hash(data: Data("amity-island box \(key)".utf8)).prefix(16).map { String(format: "%02x", $0) }.joined()
        return (at, SymmetricKey(data: SHA256.hash(data: Data("amity-island lock \(key)".utf8))))
    }

    private func close(_ text: String, _ key: String) throws -> Data {
        let l = lock(key), small = try (Data(text.utf8) as NSData).compressed(using: .zlib) as Data
        guard let d = try AES.GCM.seal(small, using: l.key, authenticating: Data(l.at.utf8)).combined else { throw URLError(.cannotEncodeContentData) }
        return d
    }

    private func open(_ d: Data, _ key: String) -> String? {
        let l = lock(key)
        guard let s = try? AES.GCM.SealedBox(combined: d), let small = try? AES.GCM.open(s, using: l.key, authenticating: Data(l.at.utf8)),
              let text = try? (small as NSData).decompressed(using: .zlib) as Data else { return nil }
        return String(data: text, encoding: .utf8)
    }

    // MARK: what the page asks

    /// `look` for a newer letter than the one with the number n, `lay` one, or `drop` the box. The answer has the number of the letter that lies there now, and its text if that is
    /// another one than n. `opened` asks what the app was opened with.
    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage) async -> (Any?, String?) {
        guard message.frameInfo.isMainFrame, let m = message.body as? [String: Any], let what = m["do"] as? String else { return (nil, "what?") }
        if what == "opened" { return (Tank.shared.opened(), nil) }
        guard let key = m["key"] as? String, key.count == 22 else { return (nil, "which box?") }
        let n = (m["n"] as? NSNumber)?.int64Value ?? 0
        var task = UIBackgroundTaskIdentifier.invalid
        let done = { if task != .invalid { UIApplication.shared.endBackgroundTask(task); task = .invalid } }
        if what == "lay" { task = UIApplication.shared.beginBackgroundTask(expirationHandler: done) }          // often the last thing before the app is put away
        defer { done() }
        do {
            switch what {
            case "look": return (try await ask(key, "?n=\(n)"), nil)
            case "lay":
                let secs = (m["keep"] as? NSNumber)?.intValue ?? 0
                return (try await ask(key, "?n=\(n)" + (secs > 0 ? "&keep=\(secs)" : ""), try close(m["text"] as? String ?? "", key)), nil)
            case "drop": return (try await ask(key, "?drop", Data()), nil)
            default: return (nil, "what?")
            }
        } catch { return (nil, "no way through") }
    }

    private func ask(_ key: String, _ more: String, _ letter: Data? = nil) async throws -> [String: Any] {
        guard let url = URL(string: lock(key).at + more, relativeTo: home) else { throw URLError(.badURL) }
        var r = URLRequest(url: url)
        if let letter { r.httpMethod = "POST"; r.httpBody = letter }
        let (d, a) = try await net.data(for: r)
        guard let h = a as? HTTPURLResponse, (200 ..< 300).contains(h.statusCode), let n = h.value(forHTTPHeaderField: "x-n").flatMap({ Int64($0) }) else { throw URLError(.badServerResponse) }
        guard h.statusCode == 200 else { return ["n": n] }
        if let text = open(d, key) { return ["n": n, "text": text] }
        return ["n": n, "bad": true]
    }
}
