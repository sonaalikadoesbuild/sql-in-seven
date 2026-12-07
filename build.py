# Rebuilds ../index.html from the source files in this folder.
# Run from the repository root:  python3 src/build.py
import pathlib
src = pathlib.Path(__file__).parent
page = (src / 'shell.html').read_text()
for key, name in [('DATA', 'data.js'), ('COURSE', 'course.js'), ('QUIZPLUS', 'quizplus.js'), ('NOTESPLUS', 'notesplus.js'), ('APP', 'app.js')]:
    page = page.replace(f'/*__{key}__*/', (src / name).read_text())
head = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<meta name="description" content="SQL in Seven: a free, hands-on, seven-day SQL course that runs in your browser, with a guide, practice, quizzes, a final exam and a certificate.">\n'
        '</head>\n<body>\n')
page = page.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
(src.parent / 'index.html').write_text(head + page + '\n</body>\n</html>\n')
print('Built index.html')
