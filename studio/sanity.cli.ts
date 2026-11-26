import { defineCliConfig } from 'sanity/cli'
import { DATASET, PROJECT_ID, STUDIO_HOST } from './project'

export default defineCliConfig({
  api: { projectId: PROJECT_ID, dataset: DATASET },
  studioHost: STUDIO_HOST,
  // The Studio staff use changes only when we deploy it.
  deployment: { appId: 'cx82btsf1fo1fp9m0bcirmim', autoUpdates: false },
})
