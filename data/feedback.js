// Куда уходит анонимный фидбек (index.html, раздел «Фидбек»).
// Отзывы отправляются в Google Форму «Оставь свой отзыв!» (https://forms.gle/Qz7RHNfaxhHgyzE19)
// и видны в её ответах и в связанной Google Таблице.
// formAction — адрес formResponse формы; ratingField / messageField — имена полей entry.<id>.
// Если форму пересоздать, id полей поменяются — их нужно обновить здесь.
window.FEEDBACK = {
  formAction: 'https://docs.google.com/forms/d/e/1FAIpQLScvK3BDy5Sl8Zim0MnNh5Sg4PzwEai7yfBI0zkToQpeLDqh1A/formResponse',
  ratingField: 'entry.822653478',   // «Оценка», 1–5, обязательное
  messageField: 'entry.801454255',  // «Текст сообщения:», необязательное
};
