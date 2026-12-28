import MultipeerConnectivity
import NearbyInteraction
import UIKit

/// Two phones side by side. While the page asks for it, each looks for the other over Bluetooth and Wi-Fi, hands over its shark as a line of letters
/// (src/meet.js), and, where both have the chip for it, measures how far apart they are. It goes from one phone to the other and nowhere else.
final class Meet: NSObject {
    static let shared = Meet()
    private static let service = "amity-shark"

    private var session: MCSession?
    private var sign: MCNearbyServiceAdvertiser?
    private var eye: MCNearbyServiceBrowser?
    private var gauge: NISession?
    private var tag = "", card: [String: String] = [:], told = Date.distantPast

    func on(code: String, name: String) {
        off()
        tag = UUID().uuidString
        card = ["code": String(code.prefix(400)), "name": String(name.prefix(24))]
        let me = MCPeerID(displayName: String(tag.prefix(12)))          // a name for this once, not the phone's
        let s = MCSession(peer: me, securityIdentity: nil, encryptionPreference: .required)
        s.delegate = self
        session = s
        let a = MCNearbyServiceAdvertiser(peer: me, discoveryInfo: ["tag": tag], serviceType: Self.service)
        a.delegate = self; a.startAdvertisingPeer(); sign = a
        let e = MCNearbyServiceBrowser(peer: me, serviceType: Self.service)
        e.delegate = self; e.startBrowsingForPeers(); eye = e
    }

    func off() {
        sign?.stopAdvertisingPeer(); eye?.stopBrowsingForPeers(); session?.disconnect(); gauge?.invalidate()
        sign = nil; eye = nil; session = nil; gauge = nil
    }

    /// The pup that was handed over has been taken in: whoever gave it can let it go.
    func took() { send(["took": "1"]) }

    private func send(_ m: [String: String]) {
        guard let s = session, !s.connectedPeers.isEmpty, let d = try? JSONSerialization.data(withJSONObject: m) else { return }
        try? s.send(d, toPeers: s.connectedPeers, with: .reliable)
    }

    private func tell(_ m: [String: Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: m) else { return }
        Tank.shared.say("window.JAWZ && JAWZ.met && JAWZ.met(\(String(decoding: d, as: UTF8.self)))")
    }

    /// Connected: here is mine. With the chip, a token goes along by which the other phone can measure the distance.
    private func hello() {
        var m = card
        if NISession.deviceCapabilities.supportsPreciseDistanceMeasurement {
            let g = NISession()
            g.delegate = self
            gauge = g
            if let t = g.discoveryToken, let d = try? NSKeyedArchiver.archivedData(withRootObject: t, requiringSecureCoding: true) { m["token"] = d.base64EncodedString() }
        }
        send(m)
    }

    private func got(_ d: Data) {
        guard let m = try? JSONSerialization.jsonObject(with: d) as? [String: String] else { return }
        if m["took"] != nil { return tell(["k": "took"]) }
        guard let code = m["code"], code.count < 400 else { return }
        var near = false
        if let g = gauge, let b = m["token"].flatMap({ Data(base64Encoded: $0) }), let t = try? NSKeyedUnarchiver.unarchivedObject(ofClass: NIDiscoveryToken.self, from: b) {
            g.run(NINearbyPeerConfiguration(peerToken: t)); near = true
        }
        tell(["k": "found", "code": code, "name": m["name"] ?? "", "near": near])
    }
}

extension Meet: MCSessionDelegate {
    func session(_ s: MCSession, peer: MCPeerID, didChange state: MCSessionState) {
        DispatchQueue.main.async { [self] in
            guard s === session else { return }
            if state == .connected { hello() }
            if state == .notConnected { gauge?.invalidate(); gauge = nil; tell(["k": "lost"]) }
        }
    }
    func session(_ s: MCSession, didReceive data: Data, fromPeer peer: MCPeerID) { DispatchQueue.main.async { [self] in if s === session { got(data) } } }
    func session(_ s: MCSession, didReceive stream: InputStream, withName name: String, fromPeer peer: MCPeerID) {}
    func session(_ s: MCSession, didStartReceivingResourceWithName name: String, fromPeer peer: MCPeerID, with progress: Progress) {}
    func session(_ s: MCSession, didFinishReceivingResourceWithName name: String, fromPeer peer: MCPeerID, at url: URL?, withError error: Error?) {}
}

extension Meet: MCNearbyServiceAdvertiserDelegate, MCNearbyServiceBrowserDelegate {
    /// Both see each other; the one whose tag comes later in the alphabet does the asking.
    func browser(_ b: MCNearbyServiceBrowser, foundPeer peer: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        DispatchQueue.main.async { [self] in
            guard b === eye, let s = session, s.connectedPeers.isEmpty, let t = info?["tag"], t < tag else { return }
            b.invitePeer(peer, to: s, withContext: nil, timeout: 20)
        }
    }
    func browser(_ b: MCNearbyServiceBrowser, lostPeer peer: MCPeerID) {}
    func browser(_ b: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) { barred() }
    func advertiser(_ a: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) { barred() }
    func advertiser(_ a: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peer: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        DispatchQueue.main.async { [self] in invitationHandler(a === sign && session?.connectedPeers.isEmpty == true, session) }
    }
    private func barred() { DispatchQueue.main.async { [self] in off(); tell(["k": "barred"]) } }
}

extension Meet: NISessionDelegate {
    func session(_ s: NISession, didUpdate objects: [NINearbyObject]) {
        guard s === gauge, let d = objects.first?.distance, told.timeIntervalSinceNow < -0.15 else { return }
        told = Date()
        tell(["k": "near", "d": Double(d)])
    }
    func session(_ s: NISession, didInvalidateWith error: Error) { if s === gauge { gauge = nil } }          // not allowed, or too long in the background: the button does it too
}
