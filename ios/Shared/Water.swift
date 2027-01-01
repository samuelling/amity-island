import SwiftUI
import UIKit

/// The pictures were taken in the tank itself, from just above the water: three lights, four distances, three of each, and two of each light with
/// nobody in them (ios/Fin/Water). A widget gets a piece of one, cut so that the fin is somewhere else every time.
enum Water {
    /// Where the fin stands in a picture of a thousand by a thousand: across, where it comes out of the water, and how high it is.
    private static let fins: [[(x: Double, y: Double, h: Double)]] = [
        [(689, 386, 40), (334, 384, 48), (425, 375, 44)], [(311, 430, 74), (681, 436, 81), (545, 484, 84)],
        [(613, 460, 129), (394, 482, 138), (424, 501, 147)], [(561, 506, 339), (432, 506, 358), (462, 505, 317)],
    ]

    /// In the widget they are its own; the app finds them inside the widget it carries.
    private static let home: Bundle = Bundle.main.bundlePath.hasSuffix(".appex") ? .main : Bundle.main.builtInPlugInsURL.flatMap { Bundle(url: $0.appendingPathComponent("Fin.appex")) } ?? .main

    static func name(_ l: Look) -> String { "\(l.light)\(l.near.map(String.init) ?? "w")\(Array("abc")[l.near == nil ? l.take % 2 : l.take])" }

    /// size: in points, scale: dots to a point
    static func picture(_ l: Look, _ size: CGSize, _ scale: CGFloat) -> UIImage? {
        guard size.width > 1, size.height > 1, let u = home.url(forResource: name(l), withExtension: "webp"), let d = try? Data(contentsOf: u), let i = UIImage(data: d)?.cgImage else { return nil }
        let W = Double(i.width), k = W / 1000, r = size.width / size.height
        // how much of it: a small one is a close look at the fin, a wide one takes all there is
        var w = r > 1.4 ? 1000.0 : l.near == 3 ? 800 : 660, h = w / r
        if size.width > 250, r < 1.4 { h = 1000; w = h * r }
        if h > 1000 { h = 1000; w = h * r }
        if w > 1000 { w = 1000; h = w / r }
        var x = (1000 - w) / 2, y = (1000 - h) * 0.4
        if let n = l.near {
            let f = fins[n][l.take], side = l.flip ? 1 - l.side : l.side
            x = f.x - side * w
            y = f.y - f.h * 0.5 - h * 0.46
        } else { x = l.side * (1000 - w) }
        let c = CGRect(x: min(max(0, x), 1000 - w) * k, y: min(max(0, y), 1000 - h) * k, width: w * k, height: h * k)
        guard let cut = i.cropping(to: c) else { return nil }
        let out = UIGraphicsImageRendererFormat(); out.scale = 1; out.opaque = true
        let px = CGSize(width: (size.width * scale).rounded(), height: (size.height * scale).rounded())
        return UIGraphicsImageRenderer(size: px, format: out).image { g in
            g.cgContext.interpolationQuality = .high
            if l.flip { g.cgContext.translateBy(x: px.width, y: 0); g.cgContext.scaleBy(x: -1, y: 1) }
            UIImage(cgImage: cut).draw(in: CGRect(origin: .zero, size: px))
        }
    }
}

/// A fin as anybody would draw it, its foot along the bottom.
struct FinShape: Shape {
    func path(in r: CGRect) -> Path {
        let p = { (x: Double, y: Double) in CGPoint(x: r.minX + x * r.width, y: r.maxY - y * r.height) }
        var q = Path(); q.move(to: p(0, 0))
        q.addCurve(to: p(0.80, 1), control1: p(0.30, 0.30), control2: p(0.52, 0.94))
        q.addCurve(to: p(0.86, 0.90), control1: p(0.87, 1.02), control2: p(0.90, 0.97))
        q.addCurve(to: p(1, 0), control1: p(0.72, 0.60), control2: p(0.74, 0.20)); q.closeSubpath()
        return q
    }
}

/// The line between water and air, with a little swell on it.
struct SwellShape: Shape {
    var n = 3.0, high = 0.5, from = 0.0
    func path(in r: CGRect) -> Path {
        var q = Path()
        for i in 0 ... 60 { let u = Double(i) / 60, y = r.midY + sin((u * n + from) * 2 * .pi) * high * r.height / 2, c = CGPoint(x: r.minX + u * r.width, y: y); i == 0 ? q.move(to: c) : q.addLine(to: c) }
        return q
    }
}

/// For the lock screen, where there is only light and dark: a line, and a fin on it.
struct FinLine: View {
    let look: Look
    var round = false
    var body: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height, s = [0.24, 0.36, 0.52, 0.74][look.near ?? 0] * h * (round ? 0.72 : 1), y = h * (round ? 0.66 : 0.80), x = (round ? 0.5 + 0.28 * (look.side - 0.5) : 0.06 + 0.88 * look.side) * w
            if look.near != nil { FinShape().fill().frame(width: s * 0.98, height: s).scaleEffect(x: look.flip ? -1 : 1).position(x: x, y: y - s / 2 + 1) }
            SwellShape(n: round ? 1.6 : 4, high: 1, from: look.side).stroke(style: StrokeStyle(lineWidth: max(1.5, h * 0.035), lineCap: .round)).frame(height: h * 0.06).position(x: w / 2, y: y + h * 0.035)
            SwellShape(n: round ? 1.2 : 3, high: 1, from: look.side + 0.4).stroke(style: StrokeStyle(lineWidth: max(1, h * 0.022), lineCap: .round)).opacity(0.5).frame(width: w * 0.7, height: h * 0.05).position(x: w * (0.3 + 0.4 * look.side), y: y + h * 0.125)
        }
    }
}
