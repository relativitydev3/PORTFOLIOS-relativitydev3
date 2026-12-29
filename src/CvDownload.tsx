import { portfolio } from './data/portfolio'
import { Icon } from './Icon'

export function CvDownload() {
  return (
    <a href={portfolio.cv} download type="application/pdf" aria-label="Descargar CV en PDF">
      <span>Descargar</span> CV <Icon name="download" size={17} />
    </a>
  )
}
