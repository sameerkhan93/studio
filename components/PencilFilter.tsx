/**
 * Hidden SVG filter that turns any photo into a pencil drawing (edge detection
 * over a light grey wash). Used with the .as-sketch class to stand in for an
 * input sketch next to the finished photo. Rendered once in the root layout.
 */
export function PencilFilter() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <filter id="morphe-pencil" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="saturate" values="0" result="grey" />
        <feConvolveMatrix in="grey" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" divisor="1" preserveAlpha="true" edgeMode="duplicate" result="edges" />
        <feComponentTransfer in="edges" result="lines">
          <feFuncR type="linear" slope="-4" intercept="1" />
          <feFuncG type="linear" slope="-4" intercept="1" />
          <feFuncB type="linear" slope="-4" intercept="1" />
        </feComponentTransfer>
        <feComponentTransfer in="grey" result="wash">
          <feFuncR type="linear" slope="0.25" intercept="0.77" />
          <feFuncG type="linear" slope="0.25" intercept="0.76" />
          <feFuncB type="linear" slope="0.25" intercept="0.74" />
        </feComponentTransfer>
        <feBlend in="lines" in2="wash" mode="multiply" />
      </filter>
    </svg>
  );
}
