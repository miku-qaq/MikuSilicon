// Run with xcrun swift -O benchmarks/MetalGemm.swift
import Foundation
import Metal
import MetalPerformanceShaders

guard let device = MTLCreateSystemDefaultDevice(), MPSSupportsMTLDevice(device),
      let queue = device.makeCommandQueue() else { fatalError("Metal Performance Shaders unavailable") }
let warm = 5, count = 21
var rows = [[String: Any]]()
for n in [256, 512, 1024, 2048, 4096] {
    let descriptor = MPSMatrixDescriptor(rows: n, columns: n, rowBytes: n * 4, dataType: .float32)
    func matrix(_ seed: Int) -> MPSMatrix {
        let buf = device.makeBuffer(length: n*n*4, options: .storageModeShared)!
        let v = buf.contents().bindMemory(to: Float.self, capacity: n*n)
        var state = UInt32(seed)
        for i in 0..<(n*n) {
            state = state &* 1664525 &+ 1013904223
            v[i] = Float(Int(state >> 24) - 128) / 128
        }
        return MPSMatrix(buffer: buf, descriptor: descriptor)
    }
    let a = matrix(11), b = matrix(29), c = matrix(0)
    let op = MPSMatrixMultiplication(device: device, transposeLeft: false, transposeRight: false,
                                    resultRows: n, resultColumns: n, interiorColumns: n, alpha: 1, beta: 0)
    let batch = n < 1024 ? 32 : (n < 4096 ? 4 : 1)
    var samples = [Double]()
    for i in 0..<(warm+count) {
        let cmd = queue.makeCommandBuffer()!
        for _ in 0..<batch { op.encode(commandBuffer: cmd, leftMatrix: a, rightMatrix: b, resultMatrix: c) }
        cmd.commit()
        cmd.waitUntilCompleted()
        guard cmd.status == .completed, cmd.gpuEndTime > cmd.gpuStartTime else { fatalError("GPU timing failed") }
        if i >= warm { samples.append((cmd.gpuEndTime - cmd.gpuStartTime)*1000/Double(batch)) }
    }
    let ap = a.data.contents().assumingMemoryBound(to: Float.self)
    let bp = b.data.contents().assumingMemoryBound(to: Float.self)
    let cp = c.data.contents().assumingMemoryBound(to: Float.self)
    var err = 0.0
    for i in [0, n/3, n/2, n-1] {
        for j in [0, n/3, n/2, n-1] {
            var ref = 0.0
            for k in 0..<n { ref += Double(ap[i*n+k]) * Double(bp[k*n+j]) }
            let diff = abs(ref-Double(cp[i*n+j]))
            guard diff.isFinite && diff < 0.01 else { fatalError("Validation failed") }
            err = max(err,diff)
        }
    }
    rows.append(["n": n, "batch": batch, "samplesMs": samples, "maxAbsError16": err])
}
let os = ProcessInfo.processInfo.operatingSystemVersion
let json: [String: Any] = ["gpu":device.name,"os":"macOS \(os.majorVersion).\(os.minorVersion).\(os.patchVersion)",
   "date":String(ISO8601DateFormatter().string(from: Date()).prefix(10)), "precision":"FP32",
   "warmup":warm,"method":"MPSMatrixMultiplication", "rows":rows]
print(String(decoding: try JSONSerialization.data(withJSONObject: json, options: [.prettyPrinted,.sortedKeys]), as: UTF8.self))
