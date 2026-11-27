import { defineAppSetup } from 'valaxy'
import { installHomeHistory } from '../features/home'

export default defineAppSetup(({ router }) => {
  installHomeHistory(router)
})
