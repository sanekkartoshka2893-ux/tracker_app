@echo off
echo Starting Tracker App...

:: Открываем сервер в отдельном окне командной строки
start cmd /k "uvicorn main:app --reload"

:: Ждем 2 секунды, чтобы сервер успел запуститься
timeout /t 2 /nobreak > NUL

:: Открываем браузер по умолчанию на нужном адресе
start http://127.0.0.1:8000/