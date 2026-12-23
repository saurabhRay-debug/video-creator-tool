// swift faces.swift <png>... → JSON {name:{w,h,face:[x,y,w,h]}} (pixels, top-left origin, largest face) via Apple Vision
import Foundation
import Vision
import AppKit
var out: [String: Any] = [:]
for p in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: p), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
  let r = VNDetectFaceRectanglesRequest(); try? VNImageRequestHandler(cgImage: cg).perform([r])
  let W = Double(cg.width), H = Double(cg.height)
  let f = (r.results ?? []).max { $0.boundingBox.width < $1.boundingBox.width }
  var o: [String: Any] = ["w": W, "h": H]
  if let b = f?.boundingBox { o["face"] = [b.minX * W, (1 - b.maxY) * H, b.width * W, b.height * H].map { ($0 * 10).rounded() / 10 } }
  out[URL(fileURLWithPath: p).deletingPathExtension().lastPathComponent] = o
}
print(String(data: try! JSONSerialization.data(withJSONObject: out, options: [.sortedKeys]), encoding: .utf8)!)
