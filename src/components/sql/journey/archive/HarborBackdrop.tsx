import type { ReactNode } from "react";

// A still waterfront below the reading surface. No WebGL is loaded on lesson pages.
export function HarborBackdrop({ children, zone }: { children: ReactNode; zone: number }) {
  return (
    <div className="relative isolate min-h-[calc(100svh-3rem)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-12 flex h-[calc(100svh-3rem)] items-end overflow-hidden bg-linear-to-b from-[#d4ecec] via-[#fff3d8] to-[#f7dbbb] dark:from-[#192930] dark:via-[#263942] dark:to-[#574638]">
          <svg
            viewBox="0 0 1200 410"
            className="h-[42svh] w-full opacity-80 dark:opacity-45"
            preserveAspectRatio="xMidYMax slice"
          >
            <path fill="#85aaa3" d="M0 223Q165 106 341 199T830 130T1200 98V410H0Z" />
            <path fill="#56877b" d="M0 219Q238 154 463 245T895 202L1200 139V410H0Z" />
            {[
              [10, 220],
              [126, 257],
              [944, 210],
              [1062, 149],
              [1130, 256],
            ].map(([x, y]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                {zone === 3 && (
                  <g>
                    <circle cy="-14" cx="67" r="59" fill="#40837e" />
                    <path
                      d="M67 -93V0M23 -10Q67 -134 111 -10"
                      stroke="#e5b060"
                      strokeWidth="5"
                      fill="none"
                    />
                  </g>
                )}
                {zone === 2 && <path d="M94 -12V-95H113V-12Z M89 -94H118V-83H89Z" fill="#b0603e" />}
                <path fill="#efc38b" d="M0 0 67 -53 134 0V153H0Z" />
                <path
                  fill={zone === 2 ? "#bb6247" : "#28675c"}
                  d="M-10 5 67 -59 144 5 135 13 67 -41 0 13Z"
                />
                <circle cx="67" cy="-11" r="10" fill="#ac6b42" />
                {[16, 76].map((dx) => (
                  <g key={dx} transform={`translate(${dx} 0)`}>
                    <path fill="#84563c" d="M0 134V46a21 21 0 0 1 42 0v88Z" />
                    <path fill="#ffd587" d="M6 58V46a15 15 0 0 1 30 0v12Z" />
                    <path stroke="#d69855" strokeWidth="5" d="M0 71H42M0 91H42M0 111H42" />
                  </g>
                ))}
              </g>
            ))}
            <path fill="#4499a4" d="M0 344H1200V410H0Z" />
            {Array.from({ length: 38 }, (_, i) => (
              <path
                key={i}
                stroke="#c3e0d6"
                strokeWidth="3"
                strokeLinecap="round"
                d={`M${(i * 151) % 1200} ${351 + ((i * 17) % 54)}h29`}
              />
            ))}
            {zone === 1 && (
              <path
                d="M0 262H1200V389H0Z M70 390V350A77 70 0 0 1 224 350V390Z M975 390V350A77 70 0 0 1 1129 350V390Z"
                fillRule="evenodd"
                fill="#ba8457"
              />
            )}
            {zone === 0 && (
              <g>
                <path fill="#fff1cc" d="M66 353 111 243V353ZM118 272 153 353H118Z" />
                <path fill="#815637" d="M51 358H166L151 378H69Z" />
              </g>
            )}
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}
