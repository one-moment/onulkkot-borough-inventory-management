# GitHub 업로드 안내

## GitHub 웹에서 업로드

1. GitHub에서 `one-moment/onulkkot-borough-inventory-management` 리포지토리를 엽니다.
2. `Add file > Upload files`를 선택합니다.
3. 이 프로젝트 폴더 안의 파일과 폴더를 모두 드래그합니다.
4. 커밋 메시지 예시:

```text
Initial order form prototype
```

5. `Commit changes`를 누릅니다.

## GitHub Desktop에서 업로드

1. GitHub Desktop에서 `File > Add Local Repository`를 선택합니다.
2. 이 프로젝트 폴더를 선택합니다.
3. 아직 Git 저장소가 아니면 `create a repository` 안내에 따라 초기화합니다.
4. 원격 저장소를 `one-moment/onulkkot-borough-inventory-management`로 연결합니다.
5. 첫 커밋 후 `Push origin`을 누릅니다.

## 터미널에서 업로드

맥북 터미널에서 프로젝트 폴더로 이동한 뒤 아래 명령을 실행합니다.

```bash
git init
git branch -M main
git add .
git commit -m "Initial order form prototype"
git remote add origin https://github.com/one-moment/onulkkot-borough-inventory-management.git
git push -u origin main
```

이미 리포지토리에 파일이 있다면 `git pull --rebase origin main` 후 다시 push하세요.
