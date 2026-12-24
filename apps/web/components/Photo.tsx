import Image from "next/image"
export function Photo({
  src,
  name,
  view = 0,
}: {
  src?: string
  name: string
  view?: number
}) {
  return src ? (
    <Image
      width={720}
      height={900}
      className="photo"
      src={src}
      alt={name + ", вид " + (view + 1)}
      loading="lazy"
    />
  ) : (
    <div
      className="photo placeholder"
      role="img"
      aria-label={"Фотография пока отсутствует, вид " + (view + 1)}
    >
      <span>SB</span>
      <small>ВИД {String(view + 1).padStart(2, "0")}</small>
    </div>
  )
}
