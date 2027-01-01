const drawings = {
  arrow:'M20 12H4m7-7-7 7 7 7', prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book:'M12 6C9 4 5 4 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  ruler:'M3 15L15 3l6 6L9 21zm3-3 3 3m0-6 2 2m1-5 3 3',
  heart:'M12 21C9 18 2 14 2 8.6 2 3 9 1.5 12 6c3-4.5 10-3 10 2.6C22 14 15 18 12 21Z',
  mountain:'M1.5 19 10 4l5 9 3-5 5 11H1.5ZM7 10l3 1.7 3-1.7m2 3 1.5 2.5',
  tree:'M12 2 5 11h3l-5 7h18l-5-7h3L12 2Zm0 16v4',
  grass:'M3 20h18M9 20q1-8-6-13Q11 9 12 20q0-14 5-17-3 7-2 17 0-7 7-9-3 3-4 9',
  waves:'M2 6q3-3 6 0t6 0 8 0M2 12q3-3 6 0t6 0 8 0M2 18q3-3 6 0t6 0 8 0',
  snow:'M12 2v20M3.34 7l17.32 10m0-10L3.34 17M9 4l3 3 3-3m-6 16 3-3 3 3M3.6 10.6l4-1.1-1.1-4m10.9 13-1.1-4 4-1.1M3.6 13.4l4 1.1-1.1 4m10.9-13-1.1 4 4 1.1',
  steps:'M6 13a3 5 -10 1 1 5-2l-.2 2Zm1 3 4-.2v2q-2 3-4 0Zm7-6a3 5 12 1 1 5 1l-.1 1-5-1Zm0 4 4 1-.5 2q-3 2-4-1Z',
  cube:'M12 2 2.5 7.5v10L12 23l9.5-5.5v-10L12 2Zm0 21V13L2.5 7.5M12 13l9.5-5.5M7.3 4.8l9.5 5.5',
  mute:'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',sound:'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14',
  close:'M5 5l14 14M5 19 19 5', expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',check:'M4 12l5 5 11-11',
  eye:'M1 12C7 2 17 2 23 12 17 22 7 22 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  paw:'M6 17c0-2 4-6 6-6s6 4 6 6-2 3-4 2q-2-1-4 0c-2 1-4 0-4-2ZM4 8a1.6 2.3 -25 1 0 0.1 0M9 3a1.6 2.5 -12 1 0 .1 0M15 3a1.6 2.5 12 1 0 .1 0M20 8a1.6 2.3 25 1 0 .1 0',
  info:'M12 8v.15M12 11v5m9-4a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  pin:'M12 22C9 18 4 14 4 9a8 8 0 0 1 16 0c0 5-5 9-8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
export function icon(id){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+drawings[id]+'"/></svg>';
}
