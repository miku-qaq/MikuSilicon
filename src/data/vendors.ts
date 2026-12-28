import { extraDevices, extraSources, extraArches, extraChanges } from './vendors-extra'
import { intelDevices, intelChanges, intelSources, intelArches } from './vendors-intel'
import { amdDevices, amdChanges, amdSources, amdArches } from './vendors-amd'
import { hygonDevices, hygonChanges, hygonSources, hygonArches } from './vendors-hygon'
import type { Device, Arch, Change, Source } from '../model'
import { huaweiDevices, huaweiChanges, huaweiSources, huaweiArches } from './vendors-huawei'
import { verified } from './vendors-shared'

export const devices: Device[] = [
  ...huaweiDevices,
  ...hygonDevices,
  ...amdDevices,
  ...intelDevices,
  ...extraDevices,
].map((d) => ({ updated: verified, ...d }))
export const arches: Arch[] = [...huaweiArches, ...hygonArches, ...amdArches, ...intelArches, ...extraArches]
export const sources: Source[] = [
  ...huaweiSources,
  ...hygonSources,
  ...amdSources,
  ...intelSources,
  ...extraSources,
]
export const changes: Change[] = [
  ...huaweiChanges,
  ...hygonChanges,
  ...amdChanges,
  ...intelChanges,
  ...extraChanges,
]
