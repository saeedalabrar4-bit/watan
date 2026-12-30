import React from "react";

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  fill?: boolean;
  priority?: boolean;
  unoptimized?: boolean;
};

export default function Image({ fill, priority, unoptimized, style, ...rest }: Props) {
  const fillStyle: React.CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }
    : {};
  return <img {...rest} style={{ ...fillStyle, ...style }} />;
}
