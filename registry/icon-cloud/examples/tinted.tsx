import { IconCloud, type IconCloudItem } from '../icon-cloud'
import { glyphs } from '../icon-cloud.icons'

const items: IconCloudItem[] = glyphs.slice(0, 12)

export default function IconCloudTinted() {
  return (
    <div className="bg-background rounded-lg border p-4">
      <IconCloud
        items={items}
        color="var(--primary)"
        tileColor="var(--background)"
        borderColor="var(--primary)"
        showControl={false}
      />
    </div>
  )
}
