// Shared 24-unit panel pictograms. Keep labels outside the illuminated key.
const paths={
 splitSale:'M3 4h9v16H3z M6 16h3 M6 13h3 M15 7h7m-3-3 3 3-3 3 M16 15h6m-3-3v6',
 vent:'M3 7h11a2.5 2.5 0 1 0-2.5-2.5 M2 12h17a2.5 2.5 0 1 0-2.5-2.5 M4 17h10a2.5 2.5 0 1 1-2.5 2.5',
 fire:'M1 12h5l3-9 5 18 3-9h6',
 pulseAuto:'M4 9a9 9 0 0 1 16-2l1 2m0-5v5h-5 M20 15a9 9 0 0 1-16 2l-1-2m0 5v-5h5 M10 8l6 4-6 4z',
 bridge:'M2 6l6 6-6 6 M9 6l6 6-6 6 M20 5v14',
 stamp:'M5 18 19 6 M7 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M17 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 charge:'M12 2v11m-4-4 4 4 4-4 M3 11v10h18V11 M7 17h10',
 firstBuffer:'M3 4h18v16H3z M7 8h10 M7 12h10 M7 16h10',
 firstBattery:'M6 5h12v16H6z M10 2h4 M13 8l-3 5h4l-3 5',
 routePulse:'M2 9h5l3-6 4 12 3-6h5 M3 15v6h18v-6',
 sound:'M2 9h4l6-5v16l-6-5H2z M15 8q4 4 0 8 M18 5q7 7 0 14',
 music:'M9 17V6l12-3v12 M9 10l12-3 M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 exportSave:'M12 2v13m-5-5 5 5 5-5 M3 15v6h18v-6',
 importSave:'M12 15V2m-5 5 5-5 5 5 M3 15v6h18v-6',
 handoff:'M12 3v4 M10 2h4 M4 7h16v13H4z M1 12v4 M23 12v4 M9 11v2 M15 11v2 M9 17h6'
}
export function actionKey(button,key,name,caption=name){
 const cell=document.createElement('div')
 cell.className='actionKey'
 button.before(cell)
 button.setAttribute('aria-label',name)
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
 const label=document.createElement('span')
 label.textContent=caption
 cell.append(button,label)
}
