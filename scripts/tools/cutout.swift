// swift scripts/tools/cutout.swift <in.jpg> <out.png> — Apple Vision person segmentation (accurate) → PNG with alpha. No installs needed.
import Foundation
import Vision
import CoreImage
import AppKit
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1])
guard let ci = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { print("bad input"); exit(1) }
let req = VNGeneratePersonSegmentationRequest(); req.qualityLevel = .accurate; req.outputPixelFormat = kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(ciImage: ci).perform([req])
guard let m = req.results?.first?.pixelBuffer else { print("no person"); exit(2) }
var mask = CIImage(cvPixelBuffer: m)
mask = mask.transformed(by: CGAffineTransform(scaleX: ci.extent.width / mask.extent.width, y: ci.extent.height / mask.extent.height))
let out = ci.applyingFilter("CIBlendWithMask", parameters: [kCIInputBackgroundImageKey: CIImage.empty(), kCIInputMaskImageKey: mask])
let ctx = CIContext()
try ctx.writePNGRepresentation(of: out, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())
print("ok", Int(ci.extent.width), Int(ci.extent.height))
