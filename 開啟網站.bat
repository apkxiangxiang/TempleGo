@echo off
chcp 65001 >nul
cd /d "%~dp0"
title TempleGo 本機預覽

set PY=
where python >nul 2>nul && set PY=python
if not defined PY where py >nul 2>nul && set PY=py
if not defined PY (
  echo.
  echo 找不到 Python。請先到 https://www.python.org/downloads/ 安裝，
  echo 安裝時勾選「Add python.exe to PATH」，再重新雙擊這個檔案。
  echo.
  echo 不想安裝的話，也可以直接看線上版：https://apkxiangxiang.github.io/TempleGo/
  echo.
  pause
  exit /b 1
)

echo.
echo  TempleGo 東勢泰興宮手機導覽：本機預覽
echo  瀏覽器會自動打開 http://localhost:8000
echo  看完後關掉這個視窗即可停止。
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8000"
%PY% -m http.server 8000
pause
