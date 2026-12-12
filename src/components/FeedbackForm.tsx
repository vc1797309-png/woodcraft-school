import { useState, type FormEvent } from 'react';
import './workshop-reference.css';
import { CONTACT_EMAIL } from '../lib/siteConfig';

export function FeedbackForm() {
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setStatus('');
    if (!topic.trim() || !message.trim()) {
      setError('Заполните тему и сообщение.');
      return;
    }
    if (!event.currentTarget.checkValidity()) {
      setError('Проверьте адрес почты или оставьте поле пустым.');
      return;
    }
    const body = message.trim() + (email.trim() ? `\n\nОбратный адрес: ${email.trim()}` : '');
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(topic.trim())}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setStatus('Письмо ещё не отправлено. Ссылка для почтового приложения подготовлена — проверьте текст и нажмите «Отправить» в нём. Если приложение не открылось, скопируйте текст формы и напишите на адрес ниже вручную.');
  };

  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setStatus(`Адрес ${CONTACT_EMAIL} скопирован.`);
    } catch {
      setStatus(`Не удалось скопировать автоматически. Выделите адрес ${CONTACT_EMAIL} и скопируйте вручную.`);
    }
  };

  return <section className="section wr-feedback" id="feedback" aria-labelledby="feedback-title">
    <div className="section-head">
      <div><div className="eyebrow">Обратная связь</div><h2 id="feedback-title">Нашли ошибку или есть вопрос?</h2></div>
      <p className="section-intro">Без регистрации: форма лишь готовит письмо в вашем почтовом приложении. Текст не сохраняется и не передаётся серверу сайта или в аналитику.</p>
    </div>
    <div className="wr-feedback-grid">
      <form className="wr-form" onSubmit={onSubmit} noValidate>
        <label htmlFor="fb-topic">Тема <span aria-hidden="true">*</span></label>
        <input id="fb-topic" name="topic" required aria-required="true" value={topic} onChange={e => setTopic(e.target.value)} maxLength={140} autoComplete="off"/>
        <label htmlFor="fb-message">Сообщение <span aria-hidden="true">*</span></label>
        <textarea id="fb-message" name="message" required aria-required="true" rows={6} maxLength={4000} value={message} onChange={e => setMessage(e.target.value)}/>
        <label htmlFor="fb-email">Почта для ответа <small>(необязательно)</small></label>
        <input id="fb-email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"/>
        {error && <p className="wr-form-error" role="alert">{error}</p>}
        <button type="submit" className="button-primary">Открыть письмо в почте</button>
      </form>
      <div className="wr-contact">
        <p>Или напишите напрямую:</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="wr-address">{CONTACT_EMAIL}</a>
        <button type="button" className="button-secondary" onClick={copy}>Скопировать адрес</button>
        <p className="wr-status" role="status" aria-live="polite">{status}</p>
      </div>
    </div>
  </section>;
}
