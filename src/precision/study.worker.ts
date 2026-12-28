import { run, type Job } from './study'
self.onmessage = (event: MessageEvent<Job>) => {
  try {
    self.postMessage({ result: run(event.data) })
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : '无法完成实验。' })
  }
}
