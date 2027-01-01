import Foundation
import Security

/// What the app leaves for the home screen: when she will be hungry, whether she is in the tank, and how light it is going to be. The page works it
/// out (src/fin.js) whenever you put the tank down. It lies in the part of the keychain that the app and its widget have in common, on this device.
struct Note: Codable {
    var at = 0.0                        // seconds since 1970, as everything here
    var hungry = 0.0, thin = 0.0        // from when on; 0: not in the days to come
    var here = false                    // is there anybody in the water
    var home = 0.0                      // out at sea: back around then
    var light = ""                      // d, e or n, for every half hour from `at` on

    private static let place: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: "fin", kSecAttrAccount: "her", kSecAttrAccessGroup: "Y4HDFDP479.com.samuelling.jawz.shared", kSecUseDataProtectionKeychain: true]

    static func read() -> Note? {
        var q = place, r: AnyObject?
        q[kSecReturnData] = true
        guard SecItemCopyMatching(q as CFDictionary, &r) == errSecSuccess, let d = r as? Data else { return nil }
        return try? JSONDecoder().decode(Note.self, from: d)
    }

    @discardableResult static func write(_ text: String) -> OSStatus {
        guard let d = text.data(using: .utf8), d.count < 4000, (try? JSONDecoder().decode(Note.self, from: d)) != nil else { return errSecParam }
        let s = SecItemUpdate(place as CFDictionary, [kSecValueData: d] as CFDictionary)
        guard s == errSecItemNotFound else { return s }
        var q = place
        q[kSecValueData] = d; q[kSecAttrAccessible] = kSecAttrAccessibleAfterFirstUnlock
        return SecItemAdd(q as CFDictionary, nil)
    }
}

/// One look at the water: in what light, how near the fin is, and where in the picture.
struct Look: Equatable {
    var light: Character = "d"          // day, evening, night
    var near: Int?                      // 0 far away ... 3 right here. nil: only water
    var take = 0                        // which of the pictures of this kind
    var flip = false
    var side = 0.5                      // how far to the right she is to be

    /// Every quarter of an hour another one. What she is like by then follows from the note; where she is, nobody knows.
    init(at t: Date, note: Note?) {
        let s = t.timeIntervalSince1970
        var r = Dice(seed: UInt64(max(0, s / 900)) &* 0x9E37_79B9_7F4A_7C15 ^ UInt64(max(0, note?.at ?? 0)))
        let hour = Calendar.current.component(.hour, from: t), i = note.map { Int((s - $0.at) / 1800) } ?? -1
        if let l = note?.light, i >= 0, i < l.count { light = l[l.index(l.startIndex, offsetBy: i)] } else { light = hour < 6 || hour > 19 ? "n" : hour == 6 || hour > 17 ? "e" : "d" }
        take = r.next(3); flip = r.next(2) == 1; side = 0.24 + 0.52 * r.part()
        guard let n = note, n.here || n.home > 0 && s > n.home else { near = nil; return }
        if !n.here { near = 2 } else if n.hungry <= 0 { near = s - n.at < 86400 ? 0 : 1 } else if s < n.at + 0.5 * (n.hungry - n.at) { near = 0 } else if s < n.hungry { near = 1 } else if n.thin <= 0 || s < n.hungry + 0.45 * max(0, n.thin - n.hungry) { near = 2 } else { near = 3 }
    }

    init(light: Character, near: Int?, take: Int, flip: Bool, side: Double) { self.light = light; self.near = near; self.take = take; self.flip = flip; self.side = side }

    /// For those who have it read to them.
    var said: String { switch near { case nil: "Water, and nothing in it"; case 0: "Water. A fin, a long way off"; case 1: "Water. A fin"; case 2: "Water. A fin, quite near"; default: "A fin, right in front of you" } }
}

/// The same throws for the same seed, in the app as on the home screen.
struct Dice {
    private var s: UInt64
    init(seed: UInt64) { s = seed | 1 }
    private mutating func roll() -> UInt64 { s &+= 0x9E37_79B9_7F4A_7C15; var z = s; z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9; z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB; return z ^ (z >> 31) }
    mutating func next(_ n: Int) -> Int { Int(roll() % UInt64(n)) }
    mutating func part() -> Double { Double(roll() % 1_000_000) / 1_000_000 }
}
