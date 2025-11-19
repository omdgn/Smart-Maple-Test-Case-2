// Browser console'a yapıştır:
document.querySelectorAll('.fc-event').forEach(el => {
  console.log('Event:', el.textContent, 'Classes:', el.className);
});
