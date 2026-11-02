# 판매·손익 대시보드 (v2.3)

암호화된 단일 HTML(`index.html`) 대시보드입니다. 데이터는 비밀번호로 암호화되어 있으며, 비밀번호는 이 저장소·문서에 기록하지 않습니다.

## 데이터 기준
- 일보DB: 2019.01 ~ 2026.10 (월초 마감 후 갱신)
- 결산DB: 2019.01 ~ 2026.09 (익월 중순 갱신)
- 일보 최신 월과 결산 최신 월이 다를 수 있습니다. 최신 월(2026.10)은 `매출(일보)`·`판매(일보)` 기준에서만 조회되며, 결산 기준(환산/결산)에서는 결산이 반영된 월까지 조회됩니다.

## 갱신 절차 (`tools/`)
1. 결산 큐브: `python3 make_cube.py j1921.xlsx,j2224.xlsx,j2526.xlsx cube.json`
2. 일보·지점 큐브: `python3 make_cube_ilbo.py cube_i.json 40 cube_s.json 지점매칭표.xlsx`
3. 빌드: `python3 build_pack.py template.html cube.json cube_i.json cube_s.json <비밀번호> index.html` (`template.html` = `template_v2.3.html` 복사본)
4. 결산 월이 늘어나면 큐브만 재생성하면 됩니다(템플릿 수정 불필요, 월 한도는 데이터에서 자동 인식).

원본 DB, `cube*.json`, 지점매칭표는 저장소에 올리지 않습니다.
