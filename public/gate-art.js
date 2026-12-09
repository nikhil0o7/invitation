// Simple Telugu wedding portraits drawn in the door's inherited gold color.
const portraits = {
  bride: `
    <path d="M58 83V55c0-23 14-35 32-35 21 0 33 15 33 35v41" fill="currentColor" fill-opacity=".06"/>
    <path d="M66 54c0-17 11-28 25-28 17 0 27 13 27 29v16c0 19-12 33-26 33S66 89 66 71Z"/>
    <path d="M66 59c14-6 23-14 29-28 5 12 12 20 23 24M91 29v17"/>
    <path d="m91 44 4 6-4 6-4-6Z" fill="currentColor" fill-opacity=".5"/>
    <path d="M78 68q5-4 10 0m11 0q5-4 10 0M96 74l2 6-4 1m-8 10q7 5 14-1"/>
    <circle cx="94" cy="61" r="1.8" fill="currentColor" stroke="none"/>
    <path d="M64 74q-8 3-4 11m58-10q8 4 4 11M59 87l4 7 4-7Zm61 0-4 7h8Z"/>
    <path d="M81 101v9m23-10v11M80 108c-17 3-35 12-43 32l-13 71q27 16 66 16t66-16l-14-71c-8-19-25-28-38-31" fill="currentColor" fill-opacity=".035"/>
    <path d="M76 112q16 24 34 0M72 117q20 33 43 0m-25 12 4 7-4 7-4-7Z"/>
    <path d="M63 120c14 29 38 55 72 74m-80-68c14 31 41 60 78 79M52 145l-7 49q18 13 42 13m43-62 7 42q-20 16-48 20M52 149l14 5m52-2 14-5"/>
    <path d="M75 215v10m12-12v14m12-13v12m12-11v9M48 190l-2 8m6-7-2 9m75-10 3 9m-10-7 3 9"/>
    <g fill="currentColor" fill-opacity=".17"><circle cx="62" cy="43" r="4"/><circle cx="58" cy="51" r="4"/><circle cx="57" cy="60" r="4"/><circle cx="58" cy="69" r="4"/><circle cx="58" cy="79" r="4"/><circle cx="57" cy="89" r="4"/><circle cx="56" cy="99" r="4"/><circle cx="55" cy="109" r="4"/></g>
    <path d="M48 238h30m24 0h30m-42-4 4 4-4 4-4-4Z"/>`,
  groom: `
    <path d="M58 57c-3-26 11-37 32-37 22 0 34 15 31 38-13-2-23-10-29-22-8 13-18 19-34 21Z" fill="currentColor" fill-opacity=".08"/>
    <path d="M62 55v18c0 19 12 32 28 32s28-13 28-32V55M62 64q-9-4-8 5 0 8 10 10m54-15q9-4 8 5 0 8-10 10"/>
    <path d="M72 69q5-4 10 0m15 0q5-4 10 0M88 75l-2 8h5m-11 8q10 5 19 0"/>
    <path d="M85 53v8m7-8v8m-7 0q4 4 7 0"/>
    <path d="M78 103v9m24-9v9M78 110c-25 3-39 16-43 39l-9 62q29 16 64 16t64-16l-9-62c-4-23-18-36-43-39" fill="currentColor" fill-opacity=".035"/>
    <path d="M77 113q13 14 27 0M62 115l-9 67 26 29m-24-93-9 64 27 33M113 116l12 70-18 29m12-96 13 69-18 29"/>
    <path d="M72 124q17 29 36 0m-17 14v10m-4-5h8M48 153l-4 40q24 10 47 12m42-52 4 40q-23 11-46 12"/>
    <path d="M40 190l-1 8m6-7-1 9m88-9 1 9m4-10 2 8M67 216v8m12-10v12m12-12v13m12-13v12m12-10v8"/>
    <path d="M48 238h30m24 0h30m-42-4 4 4-4 4-4-4Z"/>`,
};

export function gatePortraitMarkup(person) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 260" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${portraits[person] || portraits.bride}</svg>`;
}
