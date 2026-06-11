# 🎬 Title Tracker App

Локальное веб-приложение для отслеживания просмотренных сериалов, аниме и фильмов. Разработано с использованием Python (FastAPI) и Vanilla JavaScript.

## 🚀 Особенности
- Двухпанельный современный интерфейс в темных тонах.
- Автоматическое фоновое сохранение (debounce) при вводе данных.
- Быстрая фильтрация по статусам и умный поиск.
- Режим массового удаления (Корзина).

## 🛠 Технологии
- **Backend:** Python, FastAPI, Uvicorn
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Database:** JSON (Локальное хранение)

## 📦 Установка и запуск
1. Клонируйте репозиторий:
   ```bash
   git clone [https://github.com/sanekkartoshka2893-ux/tracker_app.git](https://github.com/sanekkartoshka2893-ux/tracker_app.git)
   
2. Перейдите в папку проекта:

cd tracker_app

3. Установите зависимости:

pip install -r requirements.txt

4. Запустите сервер:

uvicorn main:app --reload

5. Откройте в браузере http://127.0.0.1:8000