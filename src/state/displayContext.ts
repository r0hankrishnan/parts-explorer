// Drawing settings (D9) shared by the 2D drawing, the 3D view and the settings panel.
import { createContext, useContext } from 'react'
import { defaults, type Display } from '../styles/display'

export interface DisplayCtx {
  display: Display
  setDisplay: (d: Display) => void
}

export const DisplayContext = createContext<DisplayCtx>({ display: defaults(), setDisplay: () => {} })
export const useDisplay = () => useContext(DisplayContext)
