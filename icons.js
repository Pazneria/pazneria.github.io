const shapes={
 search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
 saved:'<path d="M6.6 3h10.8A1.6 1.6 0 0 1 19 4.6V21l-7-4.6L5 21V4.6A1.6 1.6 0 0 1 6.6 3Z"/>',
 play:'<path d="M5.8 4.1a1.45 1.45 0 0 1 2.2-1.2l13 7.8a1.5 1.5 0 0 1 0 2.6L8 21.1a1.45 1.45 0 0 1-2.2-1.2Z" fill="currentColor" stroke="none"/>',
 left:'<path d="m14.8 5.5-6.5 6.5 6.5 6.5"/>',right:'<path d="m9 5.5 6.5 6.5L9 18.5"/>',down:'<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
 grid:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="1.6"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.6"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.6"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.6"/></g>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" stroke-width="2.2"/>',
 more:'<path d="M4.5 12h.01M12 12h.01M19.5 12h.01" stroke-width="3.7"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 games:'<path d="M8 5h8c3 0 4.1 2.2 4.8 5.1l1.2 5.6c.6 3.4-1.8 5.2-4.3 2.8L15.1 16H8.9l-2.6 2.5c-2.5 2.4-4.9.6-4.3-2.8l1.2-5.6C3.9 7.2 5 5 8 5Z"/><path d="M5.5 10.6h4m-2-2v4M15 11.6h.1m2.5-2.4h.1"/>',
 lab:'<path d="M9 3h6M10 3v6l-6.6 9.5A1.6 1.6 0 0 0 5 21h14a1.6 1.6 0 0 0 1.5-2.5L14 9V3M7 14h10"/>',
 worlds:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5"/>',
 reading:'<path d="M12 6c-3-2.2-7-2.5-10-1v14c3-1.5 7-1.2 10 1 3-2.2 7-2.5 10-1V5c-3-1.5-7-1.2-10 1Zm0 0v14"/>',
 star:'<path d="M12 0c1.45 8.4 3.6 10.55 12 12-8.4 1.45-10.55 3.6-12 12C10.55 15.6 8.4 13.45 0 12 8.4 10.55 10.55 8.4 12 0Z" fill="currentColor" stroke="none"/>',
 github:'<path stroke="none" fill="currentColor" d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.14c-3.18.69-3.85-1.35-3.85-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.09 1.76 1.19 1.76 1.19 1.02 1.75 2.68 1.24 3.33.95.11-.74.4-1.24.73-1.52-2.54-.29-5.2-1.27-5.2-5.64 0-1.25.44-2.27 1.18-3.07-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.14 1.17a10.97 10.97 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.07 0 4.38-2.67 5.35-5.22 5.63.41.36.78 1.05.78 2.12v3.13c0 .31.21.66.79.55A11.4 11.4 0 0 0 12 .9Z"/>'
}
export const sprite='<svg aria-hidden="true" class="icons" xmlns="http://www.w3.org/2000/svg"><defs>'+Object.entries(shapes).map(([key,shape])=>'<symbol id="i-'+key+'" viewBox="0 0 24 24">'+shape+'</symbol>').join('')+'</defs></svg>';
export const icon=key=>'<svg aria-hidden="true" class="icon i-'+key+'"><use href="#i-'+key+'"/></svg>';
