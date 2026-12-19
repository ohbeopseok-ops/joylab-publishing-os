export function initChecklist(root:HTMLElement, daily=false) {
  const checks = Array.from(root.querySelectorAll<HTMLInputElement>('input[type=checkbox]'));
  const progress = root.querySelector<HTMLProgressElement>('progress')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-reset-checks]')!;
  const text = root.querySelector<HTMLElement>('[data-progress-text]')!;
  const update = () => {
    const count = checks.filter(c=>c.checked).length;
    checks.forEach(c=>{const row=c.closest('tr')??c.closest('label');if(row instanceof HTMLElement) row.style.background=c.checked?'var(--surface2)':'';});
    progress.value=count; reset.disabled=count===0;
    text.textContent=daily?`확인 ${count} / ${checks.length}`:count===checks.length?'모두 확인하셨어요. 이제 아주 작은 금액으로 시작해 보세요.':`${count} / ${checks.length} 확인`;
  };
  const clear=()=>{checks.forEach(c=>c.checked=false);update();};
  checks.forEach(c=>c.addEventListener('change',update));
  reset.addEventListener('click',clear);
  if(daily)document.addEventListener('briefing-date-change',clear);
  clear();
}
