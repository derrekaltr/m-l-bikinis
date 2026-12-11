const MEASUREMENTS = [
  { size: "XS", us: "0–2", bust: '31–32"', waist: '24–25"', hip: '34–35"' },
  { size: "S", us: "4–6", bust: '33–34"', waist: '26–27"', hip: '36–37"' },
  { size: "M", us: "8–10", bust: '35–36"', waist: '28–29"', hip: '38–39"' },
  { size: "L", us: "12–14", bust: '37–39"', waist: '30–32"', hip: '40–42"' },
  { size: "XL", us: "16–18", bust: '40–42"', waist: '33–35"', hip: '43–45"' },
];

export function SizeGuideTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[26rem] border-collapse text-left text-sm">
        <caption className="sr-only">
          Melly Girls size guide: body measurements in inches for sizes XS through XL
        </caption>
        <thead>
          <tr className="rule">
            <th scope="col" className="eyebrow py-3 pr-4 font-medium">
              Size
            </th>
            <th scope="col" className="eyebrow py-3 pr-4 font-medium">
              US
            </th>
            <th scope="col" className="eyebrow py-3 pr-4 font-medium">
              Bust
            </th>
            <th scope="col" className="eyebrow py-3 pr-4 font-medium">
              Waist
            </th>
            <th scope="col" className="eyebrow py-3 font-medium">
              Hip
            </th>
          </tr>
        </thead>
        <tbody>
          {MEASUREMENTS.map((row) => (
            <tr key={row.size} className="border-t border-ink/10">
              <th scope="row" className="py-3 pr-4 font-medium text-ink">
                {row.size}
              </th>
              <td className="py-3 pr-4 text-ink-soft">{row.us}</td>
              <td className="py-3 pr-4 text-ink-soft">{row.bust}</td>
              <td className="py-3 pr-4 text-ink-soft">{row.waist}</td>
              <td className="py-3 text-ink-soft">{row.hip}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs leading-relaxed text-ink-soft">
        Measure over bare skin, tape parallel to the floor: bust at the fullest
        point, waist at the natural crease, hip at the widest point of the
        seat. Between sizes? Our lycra has firm recovery — take the smaller
        size in tops and the larger in bottoms unless the fit notes say
        otherwise.
      </p>
    </div>
  );
}
