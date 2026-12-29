import { Component, type ReactNode } from 'react'
export class Boundary extends Component<{ fail: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  componentDidCatch() {
    this.props.fail()
  }
  render() {
    return this.state.broken ? null : this.props.children
  }
}
