# 📦 Деплой на GitHub

## Вариант 1: Создать новый репозиторий на GitHub

1. Откройте https://github.com/new
2. Создайте новый репозиторий (например: `telegram-notifications-service`)
3. **НЕ** инициализируйте с README, .gitignore или лицензией
4. Выполните команды:

```bash
cd telegram-notifications-service
git remote add origin https://github.com/YOUR_USERNAME/telegram-notifications-service.git
git branch -M main
git push -u origin main
```

## Вариант 2: Использовать существующий репозиторий

Если у вас уже есть репозиторий:

```bash
cd telegram-notifications-service
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## Быстрая команда (замените YOUR_USERNAME и REPO_NAME)

```bash
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

