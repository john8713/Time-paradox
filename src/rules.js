// 자동으로 만들어진 파일입니다. 고치려면 public 폴더의 data.js, engine.js, room.js를 고치세요.
const D=[{"id": 0, "type": "방해", "name": "인과율 말소", "desc": "지정한 지역의 영향력을 0으로 만든다.", "price": "1 AP / 오염 +2", "key": 0, "dirt": 2}, {"id": 1, "type": "방해", "name": "역사 왜곡", "desc": "지정한 지역의 영향력을 절반으로 줄인다. 소수점 이하는 버린다.", "price": "1 AP / 오염 +1", "key": 1, "dirt": 1}, {"id": 2, "type": "방해", "name": "반란 선동", "desc": "지정한 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 2, "dirt": 1}, {"id": 3, "type": "방해", "name": "연쇄 붕괴", "desc": "현재 시대에서 상대가 보유한 지역을 최대 3곳까지 골라 각 지역의 영향력을 2씩 낮춘다.", "price": "1 AP / 오염 +1", "key": 3, "dirt": 1}, {"id": 4, "type": "방해", "name": "역사의 균열", "desc": "내 말이 있는 지역에서 상대의 영향력을 8만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 4, "dirt": 1}, {"id": 5, "type": "방해", "name": "민심 이반", "desc": "현재 시대의 지배자가 보유한 지역 한 곳을 골라 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 5, "dirt": 1}, {"id": 6, "type": "방해", "name": "기술 퇴보", "desc": "지정한 청색 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 6, "dirt": 1}, {"id": 7, "type": "방해", "name": "경제 공황", "desc": "지정한 황색 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 7, "dirt": 1}, {"id": 8, "type": "방해", "name": "권력 붕괴", "desc": "지정한 적색 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 8, "dirt": 1}, {"id": 9, "type": "방해", "name": "시간 봉쇄", "desc": "지정한 상대는 다음 차례에 다른 시대로 이동할 수 없다.", "price": "0 AP / 오염 +1", "key": 9, "dirt": 1}, {"id": 10, "type": "방해", "name": "공간 봉쇄", "desc": "내 다음 차례가 시작될 때까지 다른 플레이어는 지정한 지역에 들어올 수 없다.", "price": "0 AP / 오염 +1", "key": 10, "dirt": 1}, {"id": 11, "type": "방해", "name": "강제 추방", "desc": "같은 시대에 있는 상대의 말 하나를 무작위로 선택한 공개된 미래 시대의 중앙으로 보낸다.", "price": "0 AP / 오염 +1", "key": 11, "dirt": 1}, {"id": 12, "type": "방해", "name": "역행 충격", "desc": "같은 시대에 있는 상대의 말 하나를 인접한 타일로 강제로 옮긴다.", "price": "0 AP / 오염 +1", "key": 12, "dirt": 1}, {"id": 13, "type": "방해", "name": "시간 강탈", "desc": "지정한 상대는 다음 차례에 평소보다 행동력을 1만큼 적게 받는다.", "price": "0 AP / 오염 +2", "key": 13, "dirt": 2}, {"id": 14, "type": "방해", "name": "시간 감옥", "desc": "같은 시대에 있는 상대 한 명을 지정한다. 그 상대는 다음 차례에 다른 타일로 이동할 수 없다.", "price": "0 AP / 오염 +1", "key": 14, "dirt": 1}, {"id": 15, "type": "방해", "name": "자원 동결", "desc": "지정한 상대는 다음 차례에 ‘토큰 획득’ 행동을 할 수 없다.", "price": "0 AP / 오염 +1", "key": 15, "dirt": 1}, {"id": 16, "type": "방해", "name": "자원 약탈", "desc": "같은 시대에 있는 상대 한 명에게서 미사용 토큰을 최대 3개까지 가져온다.", "price": "1 AP / 오염 +1", "key": 16, "dirt": 1}, {"id": 17, "type": "방해", "name": "기억 소거", "desc": "지정한 상대의 손패에서 카드 1장을 무작위로 골라 버린다.", "price": "0 AP / 오염 +1", "key": 17, "dirt": 1}, {"id": 18, "type": "방해", "name": "오염 전이", "desc": "내 시간오염을 1 또는 2만큼 낮추고, 같은 시대에 있는 상대 한 명에게 그만큼 옮긴다. 내 시간오염이 0이면 쓸 수 없다.", "price": "1 AP / 오염 0", "key": 18, "dirt": 0}, {"id": 19, "type": "방해", "name": "역설 폭탄", "desc": "지정한 상대의 시간오염을 3만큼 높인다.", "price": "1 AP / 오염 +1", "key": 19, "dirt": 1}, {"id": 20, "type": "특수", "name": "미래 자본", "desc": "영향력 토큰 8개를 얻는다.", "price": "1 AP / 오염 +1", "key": 20, "dirt": 1}, {"id": 21, "type": "특수", "name": "비밀 자금", "desc": "영향력 토큰 5개를 얻는다.", "price": "1 AP / 오염 0", "key": 21, "dirt": 0}, {"id": 22, "type": "특수", "name": "역사적 투자", "desc": "보유한 지역 한 곳당 토큰 1개를 얻는다. 최대 8개까지 얻을 수 있다.", "price": "1 AP / 오염 +1", "key": 22, "dirt": 1}, {"id": 23, "type": "특수", "name": "시대의 유산", "desc": "지배하는 시대 하나당 토큰 4개를 얻는다. 최대 12개까지 얻을 수 있다.", "price": "1 AP / 오염 +1", "key": 23, "dirt": 1}, {"id": 24, "type": "특수", "name": "자원 회수", "desc": "내 지역 한 곳의 영향력을 원하는 만큼 낮추고, 낮춘 만큼 토큰을 돌려받는다.", "price": "1 AP / 오염 0", "key": 24, "dirt": 0}, {"id": 25, "type": "특수", "name": "평행세계의 지식", "desc": "덱 맨 위의 카드 5장을 확인한다. 그중 2장을 가져가고 나머지는 덱 맨 아래에 놓는다.", "price": "1 AP / 오염 +1", "key": 25, "dirt": 1}, {"id": 26, "type": "특수", "name": "공간 도약", "desc": "현재 시대의 원하는 타일로 이동한다.", "price": "1 AP / 오염 0", "key": 26, "dirt": 0}, {"id": 27, "type": "특수", "name": "초공간 도약", "desc": "현재 시대의 원하는 지역으로 이동한 뒤 즉시 토큰을 투자해 영향력을 행사한다.", "price": "1 AP / 오염 +1", "key": 27, "dirt": 1}, {"id": 28, "type": "특수", "name": "과거의 지름길", "desc": "이 카드만 내고 인접한 공개된 과거 시대로 워프한다. 토큰은 내지 않는다.", "price": "1 AP / 오염 +1", "key": 28, "dirt": 1}, {"id": 29, "type": "특수", "name": "미래 귀환", "desc": "이 카드만 내고 22세기 중앙으로 워프한다.", "price": "1 AP / 오염 0", "key": 29, "dirt": 0}, {"id": 30, "type": "특수", "name": "시간의 열쇠", "desc": "이 카드만 내고 공개된 다른 시대의 중앙으로 워프한다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 30, "dirt": 1}, {"id": 31, "type": "특수", "name": "불완전한 워프", "desc": "시간오염 제한을 무시하고 워프한다. ‘타임워프’는 반드시 내야 하며, 인접하지 않은 시대로 가려면 ‘자유 좌표’도 필요하다.", "price": "1 AP / 오염 +1", "key": 31, "dirt": 1}, {"id": 32, "type": "특수", "name": "미래 기술 전수", "desc": "현재 지역이 내 소유라면 그곳의 영향력을 5만큼 높인다.", "price": "1 AP / 오염 0", "key": 32, "dirt": 0}, {"id": 33, "type": "특수", "name": "역사적 영웅", "desc": "현재 지역이 내 소유라면 그곳의 영향력을 10만큼 높인다.", "price": "1 AP / 오염 +1", "key": 33, "dirt": 1}, {"id": 34, "type": "특수", "name": "대규모 선전", "desc": "현재 시대에 내가 보유한 모든 지역의 영향력을 3씩 높인다.", "price": "1 AP / 오염 +1", "key": 34, "dirt": 1}, {"id": 35, "type": "특수", "name": "비밀 조직", "desc": "내 말이 있는 중립 지역에 토큰을 내지 않고 영향력을 4만큼 행사한다.", "price": "1 AP / 오염 +1", "key": 35, "dirt": 1}, {"id": 36, "type": "특수", "name": "영향력 증폭기", "desc": "현재 지역에 토큰을 최대 5개까지 투자한다. 투자한 토큰 수의 2배만큼 영향력을 행사한다.", "price": "1 AP / 오염 +1", "key": 36, "dirt": 1}, {"id": 37, "type": "특수", "name": "영향력 재배치", "desc": "현재 시대에 내가 보유한 지역 두 곳을 고른다. 한 곳의 영향력을 원하는 만큼 다른 곳으로 옮긴다.", "price": "0 AP / 오염 0", "key": 37, "dirt": 0}, {"id": 38, "type": "특수", "name": "역사적 동맹", "desc": "현재 지역에 있는 상대의 영향력이 5 이하라면 그보다 1만큼 높은 영향력으로 해당 지역을 점령한다.", "price": "1 AP / 오염 +1", "key": 38, "dirt": 1}, {"id": 39, "type": "특수", "name": "시간 가속", "desc": "이번 차례에 행동력을 2만큼 더 얻는다.", "price": "1 AP / 오염 0", "key": 39, "dirt": 0}, {"id": 40, "type": "특수", "name": "초과 근무", "desc": "영향력 토큰 2개를 내고 이번 차례에 행동력을 3만큼 더 얻는다.", "price": "1 AP / 오염 +1", "key": 40, "dirt": 1}, {"id": 41, "type": "특수", "name": "시간 정화", "desc": "내 시간오염을 4만큼 낮춘다.", "price": "1 AP / 오염 0", "key": 41, "dirt": 0}, {"id": 42, "type": "특수", "name": "완전 정화", "desc": "내 시간오염을 0으로 만든다.", "price": "1 AP / 오염 0", "key": 42, "dirt": 0}, {"id": 43, "type": "특수", "name": "역설 에너지", "desc": "카드를 사용하기 전의 내 시간오염 수치만큼 토큰을 얻는다. 최대 10개까지 얻을 수 있다.", "price": "1 AP / 오염 +1", "key": 43, "dirt": 1}, {"id": 44, "type": "특수", "name": "금지된 역사", "desc": "일반 덱에서 원하는 카드 1장을 가져온 뒤 덱을 섞는다.", "price": "1 AP / 오염 0", "key": 44, "dirt": 0}, {"id": 45, "type": "즉시 방어", "name": "인과율 보호", "desc": "나 또는 내 지역을 대상으로 한 방해 카드를 무효화한다.", "price": "0 AP / 오염 0", "key": 45, "dirt": 0}, {"id": 46, "type": "즉시 방어", "name": "인과율 반전", "desc": "나를 대상으로 한 방해 효과를 상대에게 되돌린다. 상대에게 그 효과를 적용할 수 있을 때만 사용한다.", "price": "0 AP / 오염 +2", "key": 46, "dirt": 2}, {"id": 47, "type": "즉시 방어", "name": "긴급 증원", "desc": "상대가 내 지역에 영향력을 행사할 때 내 토큰을 최대 5개까지 그 지역에 추가로 투자한다.", "price": "0 AP / 오염 0", "key": 47, "dirt": 0}, {"id": 48, "type": "즉시 방어", "name": "최후의 저항", "desc": "상대가 내 지역에 영향력을 행사할 때 그 지역의 기존 영향력을 5만큼 높인다.", "price": "0 AP / 오염 +2", "key": 48, "dirt": 2}, {"id": 49, "type": "즉시 방어", "name": "역사 보존", "desc": "방해 카드로 인한 영향력 감소량을 절반으로 줄인다. 소수점 이하는 버린다.", "price": "0 AP / 오염 0", "key": 49, "dirt": 0}, {"id": 50, "type": "즉시 방어", "name": "자원 보호", "desc": "내 지역의 영향력이나 내 토큰을 줄이는 방해 카드를 무효화한다.", "price": "0 AP / 오염 0", "key": 50, "dirt": 0}, {"id": 51, "type": "즉시 방어", "name": "기억 보호", "desc": "내 손패나 행동을 제한하는 ‘기억 소거’, ‘시간 강탈’, ‘자원 동결’을 무효화한다.", "price": "0 AP / 오염 0", "key": 51, "dirt": 0}, {"id": 52, "type": "즉시 방어", "name": "오염 차단", "desc": "시대 지배나 상대의 카드로 내 시간오염이 오를 때 그 상승을 막는다.", "price": "0 AP / 오염 0", "key": 52, "dirt": 0}, {"id": 53, "type": "즉시 방어", "name": "시간의 닻", "desc": "현재 시대가 사라질 때 시간미아가 되지 않고 가장 가까운 과거의 공개 시대로 즉시 이동한다. 그런 시대가 없으면 22세기로 이동한다.", "price": "0 AP / 오염 0", "key": 53, "dirt": 0}, {"id": 54, "type": "즉시 방어", "name": "비상 탈출", "desc": "강제로 이동시키거나 이동을 막는 효과를 무효화한다.", "price": "0 AP / 오염 0", "key": 54, "dirt": 0}, {"id": 55, "type": "즉시 방어", "name": "역사적 철회", "desc": "내 지역을 빼앗기면 기존 영향력의 절반만큼 토큰을 돌려받는다. 소수점 이하는 버린다.", "price": "0 AP / 오염 +1", "key": 55, "dirt": 1}, {"id": 56, "type": "사전 방어", "name": "절대 방벽", "desc": "내 지역 한 곳을 지정한다. 내 다음 차례가 시작될 때까지 상대는 그곳을 빼앗거나 방해 카드로 공격할 수 없다.", "price": "1 AP / 오염 +1", "key": 56, "dirt": 1}, {"id": 57, "type": "사전 방어", "name": "역사적 요새", "desc": "현재 지역이 내 소유라면 빼앗기기 전까지 그 지역은 방해 카드의 영향을 받지 않는다.", "price": "0 AP / 오염 0", "key": 57, "dirt": 0}, {"id": 58, "type": "사전 방어", "name": "시간 보호막", "desc": "내 다음 차례가 시작될 때까지 내 시간오염은 오르지 않는다.", "price": "1 AP / 오염 0", "key": 58, "dirt": 0}, {"id": 59, "type": "사전 방어", "name": "역사 보존 장치", "desc": "내 지역 한 곳을 지정한다. 다음에 그 지역의 영향력을 낮추는 효과가 발생하면 한 번 막는다.", "price": "0 AP / 오염 +1", "key": 59, "dirt": 1}, {"id": 60, "type": "방해", "name": "반란 선동", "desc": "지정한 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 2, "dirt": 1}, {"id": 61, "type": "방해", "name": "기술 퇴보", "desc": "지정한 청색 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 6, "dirt": 1}, {"id": 62, "type": "방해", "name": "경제 공황", "desc": "지정한 황색 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 7, "dirt": 1}, {"id": 63, "type": "방해", "name": "권력 붕괴", "desc": "지정한 적색 지역의 영향력을 5만큼 낮춘다.", "price": "1 AP / 오염 +1", "key": 8, "dirt": 1}, {"id": 64, "type": "특수", "name": "비밀 자금", "desc": "영향력 토큰 5개를 얻는다.", "price": "1 AP / 오염 0", "key": 21, "dirt": 0}, {"id": 65, "type": "특수", "name": "공간 도약", "desc": "현재 시대의 원하는 타일로 이동한다.", "price": "1 AP / 오염 0", "key": 26, "dirt": 0}, {"id": 66, "type": "특수", "name": "시간 정화", "desc": "내 시간오염을 4만큼 낮춘다.", "price": "1 AP / 오염 0", "key": 41, "dirt": 0}, {"id": 67, "type": "즉시 방어", "name": "인과율 보호", "desc": "나 또는 내 지역을 대상으로 한 방해 카드를 무효화한다.", "price": "0 AP / 오염 0", "key": 45, "dirt": 0}, {"id": 68, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 69, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 70, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 71, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 72, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 73, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 74, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 75, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 76, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 77, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 78, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 79, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 80, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 81, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 82, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 83, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 84, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 85, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 86, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 87, "type": "워프", "name": "타임워프", "desc": "이 카드만 내면 인접한 공개 시대로 워프한다. ‘자유 좌표’와 함께 내면 공개된 다른 시대 어디로든 갈 수 있다. 도착지는 해당 시대의 중앙이다. 과거로 이동할 때는 한 칸당 토큰 1개를 낸다.", "price": "1 AP / 오염 +1", "key": 68, "dirt": 1}, {"id": 88, "type": "시간대", "name": "자유 좌표", "desc": "반드시 ‘타임워프’와 함께 사용한다. 공개된 다른 시대 어디로든 워프할 수 있다. 과거로 이동할 때는 한 칸당 토큰 1개를 내고, 미래로 이동할 때는 토큰을 내지 않는다.", "price": "타임워프와 함께 1 AP / 오염 총 +1", "key": 110, "dirt": 1}, {"id": 89, "type": "시간대", "name": "자유 좌표", "desc": "반드시 ‘타임워프’와 함께 사용한다. 공개된 다른 시대 어디로든 워프할 수 있다. 과거로 이동할 때는 한 칸당 토큰 1개를 내고, 미래로 이동할 때는 토큰을 내지 않는다.", "price": "타임워프와 함께 1 AP / 오염 총 +1", "key": 110, "dirt": 1}, {"id": 90, "type": "시간대", "name": "자유 좌표", "desc": "반드시 ‘타임워프’와 함께 사용한다. 공개된 다른 시대 어디로든 워프할 수 있다. 과거로 이동할 때는 한 칸당 토큰 1개를 내고, 미래로 이동할 때는 토큰을 내지 않는다.", "price": "타임워프와 함께 1 AP / 오염 총 +1", "key": 110, "dirt": 1}, {"id": 91, "type": "시간대", "name": "자유 좌표", "desc": "반드시 ‘타임워프’와 함께 사용한다. 공개된 다른 시대 어디로든 워프할 수 있다. 과거로 이동할 때는 한 칸당 토큰 1개를 내고, 미래로 이동할 때는 토큰을 내지 않는다.", "price": "타임워프와 함께 1 AP / 오염 총 +1", "key": 110, "dirt": 1}, {"id": 92, "type": "시간대", "name": "자유 좌표", "desc": "반드시 ‘타임워프’와 함께 사용한다. 공개된 다른 시대 어디로든 워프할 수 있다. 과거로 이동할 때는 한 칸당 토큰 1개를 내고, 미래로 이동할 때는 토큰을 내지 않는다.", "price": "타임워프와 함께 1 AP / 오염 총 +1", "key": 110, "dirt": 1}, {"id": 93, "type": "시간대", "name": "자유 좌표", "desc": "반드시 ‘타임워프’와 함께 사용한다. 공개된 다른 시대 어디로든 워프할 수 있다. 과거로 이동할 때는 한 칸당 토큰 1개를 내고, 미래로 이동할 때는 토큰을 내지 않는다.", "price": "타임워프와 함께 1 AP / 오염 총 +1", "key": 110, "dirt": 1}, {"id": 94, "key": 156, "type": "미래 개변", "name": "분열", "desc": "개변을 일으킨 시대와 22세기 사이에 무작위로 새 시대 2개를 추가하고 즉시 공개한다. 각 시대에 지역 타일 6개를 놓는다. 인원별 기본 시대 수를 초과할 수 있다.", "price": "즉시 / 0 AP / 오염 0", "dirt": 0}, {"id": 95, "type": "미래 개변", "name": "예정된 분기", "desc": "미래 시대 한 곳을 보호한다. 게임이 끝날 때까지 다른 미래 개변으로 그 시대를 변경하거나 파괴하거나 소멸시킬 수 없다.", "price": "즉시 / 0 AP / 오염 0", "key": 122, "dirt": 0}, {"id": 96, "type": "미래 개변", "name": "역사의 복원", "desc": "미래 시대 한 곳을 지난 라운드의 같은 순번 차례가 시작됐을 때의 상태로 되돌린다. 최초 개변 기록은 유지한다.", "price": "즉시 / 0 AP / 오염 0", "key": 124, "dirt": 0}, {"id": 97, "type": "미래 개변", "name": "역사 가속", "desc": "아직 공개되지 않은 미래 시대 하나를 즉시 공개한다. 그 시대의 지역 두 곳을 직접 골라 각각 영향력을 1씩 행사한다.", "price": "즉시 / 0 AP / 오염 0", "key": 126, "dirt": 0}, {"id": 98, "type": "미래 개변", "name": "도시 재편", "desc": "공개된 미래 시대 하나에서 소유자와 관계없이 지역을 최대 세 곳까지 고른다. 중립 지역도 고를 수 있다. 선택한 지역을 모두 새 중립 타일로 바꾸되 말의 위치는 유지한다.", "price": "즉시 / 0 AP / 오염 0", "key": 128, "dirt": 0}, {"id": 99, "type": "미래 개변", "name": "내일의 유산", "desc": "22세기 중앙에 보급 토큰 6개를 놓는다. 이후 가장 먼저 그곳으로 워프한 사람이 모두 가져간다.", "price": "즉시 / 0 AP / 오염 0", "key": 130, "dirt": 0}, {"key": 144, "name": "문명의 대전환", "desc": "공개된 미래 시대 하나에서 상대 지역을 최대 두 곳까지 고른다. 고른 지역을 영향력 1의 내 지역으로 바꾼다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 100}, {"key": 145, "name": "시간의 역류", "desc": "공개된 미래 시대 하나를 지정한다. 그곳의 모든 말을 지정한 시대에서 가장 가까운 과거의 공개 시대 중앙으로 옮긴다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 101}, {"key": 146, "name": "잊혀진 권력", "desc": "공개된 미래 시대 하나에서 영향력이 가장 높은 지역 두 곳을 중립으로 만든다. 영향력이 같으면 무작위로 고른다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 102}, {"key": 147, "name": "기술적 특이점", "desc": "공개된 미래 시대 하나를 골라 그곳의 모든 청색 지역을 중립으로 만든다. 그 시대에 말이 있는 플레이어는 각자 카드 2장을 뽑는다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 103}, {"key": 148, "name": "역사의 정체", "desc": "공개된 미래 시대 하나를 지정한다. 다음 라운드가 끝날 때까지 그 시대에서는 새로 영향력을 행사하거나 기존 영향력을 강화할 수 없다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 104}, {"key": 149, "name": "나비효과", "desc": "보호받지 않는 공개된 미래 시대마다 지역 한 곳을 무작위로 골라 영향력을 3씩 낮춘다. 영향력은 0 미만으로 내려가지 않는다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 105}, {"key": 150, "name": "대격변", "desc": "22세기와 보호된 시대를 제외한 모든 미래 시대를 다른 시대로 교체한다. 공개 여부는 유지하며 교체된 시대의 말은 시간미아가 된다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 106}, {"key": 151, "name": "파괴", "desc": "22세기와 보호된 시대를 제외한 미래 시대 하나를 영구히 없앤다. 그곳의 말은 시간미아가 된다. 파괴된 시대는 복원할 수 없으며 거리 계산에서 제외한다.", "type": "미래 개변", "price": "즉시 / 0 AP / 오염 0", "dirt": 0, "id": 107}, {"id": 108, "type": "개인 미션", "name": "제국의 설계자", "desc": "게임이 끝날 때 시대를 2개 이상 지배하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 132, "dirt": 0}, {"id": 109, "type": "개인 미션", "name": "초기 개척자", "desc": "게임이 끝날 때 이번 판에서 가장 이른 두 시대 중 하나 이상을 지배하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 133, "dirt": 0}, {"id": 110, "type": "개인 미션", "name": "다섯 갈래", "desc": "게임이 끝날 때 다섯 가지 색의 지역을 색깔별로 한 곳 이상씩 보유하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 134, "dirt": 0}, {"id": 111, "type": "개인 미션", "name": "시간 외교관", "desc": "게임이 끝날 때 서로 다른 세 시대 이상에서 각각 지역을 한 곳 이상 보유하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 135, "dirt": 0}, {"id": 112, "type": "개인 미션", "name": "철옹성", "desc": "게임이 끝날 때 영향력이 6 이상인 지역을 세 곳 이상 보유하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 136, "dirt": 0}, {"id": 113, "type": "개인 미션", "name": "평온한 통치", "desc": "게임이 끝날 때 지배하는 시대가 하나 이상이고 내 시간오염이 2 이하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 137, "dirt": 0}, {"id": 114, "type": "개인 미션", "name": "수도 방위", "desc": "게임이 끝날 때 22세기에서 지역을 두 곳 이상 보유하고, 모든 과거 시대를 통틀어 지역을 두 곳 이상 보유하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 138, "dirt": 0}, {"id": 115, "type": "개인 미션", "name": "집중 투자", "desc": "게임이 끝날 때 같은 색의 지역을 세 곳 이상 보유하면 5점을 얻는다.", "price": "최종 평가 / +5점", "key": 139, "dirt": 0}, {"id": 116, "type": "공통 미션", "name": "국경 너머", "desc": "게임이 끝날 때 서로 다른 두 시대에서 각각 지역을 두 곳 이상 보유한 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 140, "dirt": 0}, {"id": 117, "type": "공통 미션", "name": "청정 시간선", "desc": "게임이 끝날 때 지역을 세 곳 이상 보유하고 시간오염이 3 이하인 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 141, "dirt": 0}, {"id": 118, "type": "공통 미션", "name": "문명 교류", "desc": "게임이 끝날 때 보유한 지역의 색이 네 가지 이상인 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 142, "dirt": 0}, {"id": 119, "type": "공통 미션", "name": "시간의 주인", "desc": "게임이 끝날 때 22세기 이외의 시대를 하나 이상 지배하고 있는 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 143, "dirt": 0}, {"id": 120, "type": "공통 미션", "name": "문명의 전문가", "desc": "게임이 끝날 때 같은 색의 지역을 네 곳 이상 보유한 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 152, "dirt": 0}, {"id": 121, "type": "공통 미션", "name": "미래의 자산가", "desc": "게임이 끝날 때 지역을 세 곳 이상 보유하고 미사용 영향력 토큰이 10개 이상인 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 153, "dirt": 0}, {"id": 122, "type": "공통 미션", "name": "역사의 설계자", "desc": "게임 중 미래 개변을 두 번 이상 실시한 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 154, "dirt": 0}, {"id": 123, "type": "공통 미션", "name": "견고한 지배", "desc": "게임이 끝날 때 영향력 수치가 5 이상인 지역을 세 곳 이상 보유한 사람은 모두 3점을 얻는다.", "price": "최종 평가 / +3점", "key": 155, "dirt": 0}];
const eraNames=["고대문명", "고전시대", "중세초기", "중세후기", "근세시대", "산업혁명", "정보화시대", "22세기", "태양왕조", "해양연맹", "마법문명", "공중왕국", "기계공화국", "증기문명", "인공지능령"];
const places=["의회", "요새", "사법시설", "행정시설", "시장", "농장", "생산시설", "금융시설", "연구소", "학교", "의료시설", "교통시설", "신전", "극장", "예술시설", "기록보관소", "숲", "광산", "수자원지역", "생태보호구역"];

"use strict";
let G;
const lastRound=()=>G?.last||8;// 시나리오 7장만 6라운드로 끝난다
const seq=(n,a=0)=>Array.from({length:n},(_,i)=>a+i),random=n=>Math.floor(Math.random()*n);
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function remove(a,v){let i=a.indexOf(v); if(i<0)throw Error('missing '+v); a.splice(i,1);return v}
const P=i=>G.ps[i],E=i=>G.es[i],now=()=>P(G.turn),pending=()=>G.queue[0],actor=()=>P(pending()?.who??G.turn),key=i=>D[i]?.key,has=(p,k)=>p.hand.find(c=>key(c)===k),
ename=i=>eraTitle(E(i)),fields='권력 경제 발전 정신 환경'.split(' '),
place=t=>t?places[t.id%5*4+Math.floor(t.id/5)%4]:'중앙',direction=['위','오른쪽 위','오른쪽 아래','아래','왼쪽 아래','왼쪽 위','중앙'],tile=(e,x)=>E(e).tiles[x],loc=(e,x)=>x===6?'중앙':direction[x]+' · '+place(tile(e,x)),adj=(a,b)=>a!==b&&(a===6||b===6||[1,5].includes(Math.abs(a-b))),
list=(p,e)=>E(e).tiles.filter(t=>t.owner===p.id),domains=p=>G.es.filter(e=>e.king===p.id),owned=p=>G.es.flatMap(e=>list(p,e.id)),alive=p=>!p.lost,
blocked=(p,e,x)=>x!==6&&tile(e,x).block!=null&&tile(e,x).block!==p.id,
freeTile=()=>{
 if(!G.pool.length)expandSupply();
 return {id:G.pool.pop(),owner:-1,v:0,guard:[]}
};
const branches=[
 ['수정제국','월광왕조'],['운하도시','심해문명'],['천문왕국','별빛연맹'],['백야공화국','극야왕국'],
 ['비행시대','천공연방'],['산호군도','해저왕국'],['유리도시','거울문명'],['황동제국','태엽왕국'],
 ['안개왕조','구름도시'],['사막연방','녹지제국'],['전파시대','광자문명'],['항성연맹','성운왕국']
];
const timePos=id=>G.path.indexOf(id),later=(id,ref)=>timePos(id)>timePos(ref),
 eraTitle=(e,alt=e.alt)=>(e.branch==null?eraNames[(e.template??e.id)+8*Number(alt)]:branches[e.branch][Number(alt)]+(e.cycle?' '+e.cycle:''))+(e.parallel?' · 평행 '+e.parallel:'');
function expandSupply(){
 G.pool.push(...seq(20,G.stock));G.stock+=20;shuffle(G.pool)
}
function splitTimeline(from){
 // Keep identity stable. Only the chronological path changes, including for displaced travellers.
 const arrival=[];
 while(G.pool.length<12)expandSupply();
 for(let j=0;j<2;j++){
  if(!G.branchBag.length){G.branchBag=shuffle(seq(branches.length));G.cycle++}
  const id=G.es.length,branch=G.branchBag.pop(),start=timePos(from)+1;
  G.es.push({id,inPlay:true,destroyed:false,early:false,tiles:[],alt:false,seen:[],ruled:[],king:-1,until:0,branch,cycle:G.cycle});
  G.path.splice(start+random(timePos(7)-start+1),0,id);
  openEra(id);arrival.push(id)
 }
 log('분열 · '+arrival.sort((a,b)=>timePos(a)-timePos(b)).map(ename).join(', ')+' 추가 · 총 '+timeline().length+'개 시대')
}
const specialties=[0,4,2,1,3];
// Each tile name repeats every 20 IDs. Only current, non-neutral holdings count.
// The same projection drives the HUD, final scores, and AI trial positions.
function fieldMask(p,tiles=p?owned(p):[]){
 let bits=0;
 for(const t of tiles)if(t.owner===p.id&&t.v>0)bits|=1<<(t.id%20);
 return bits
}
const hasType=(bits,code)=>!!(bits&(1<<code)),
 fieldCount=(p,k,bits=fieldMask(p))=>Number(hasType(bits,k))+hasType(bits,k+5)+hasType(bits,k+10)+hasType(bits,k+15),
 fieldWins=(p,bits=fieldMask(p))=>specialties.filter(k=>fieldCount(p,k,bits)>=3);
function log(s){G.log.unshift([G.round,s]);if(G.log.length>500)G.log.pop()}
const botNames=['AI 아틀라스','AI 셀레네','AI 오리온','AI 이리스'];
function nextBotName(names){return botNames.find(name=>!names.includes(name))}
const timeline=()=>G.path.map(E).filter(e=>e.inPlay&&!e.destroyed),
 frozen=e=>e&&e.until>=G.round,
 distance=(a,b)=>timeline().filter(e=>timePos(e.id)>Math.min(timePos(a),timePos(b))&&timePos(e.id)<=Math.max(timePos(a),timePos(b))).length,
 previousOpen=id=>timeline().filter(e=>later(id,e.id)&&e.tiles.length).at(-1),
 peopleAt=id=>G.ps.filter(p=>alive(p)&&p.e===id);
function eventCard(p,c,detail=''){
 const d=D[c];if(!d||!(d.type==='미래 개변'||d.type==='방해'||d.type.includes('방어')))return;
 G.events.push({id:++G.fx,by:p.id,card:c,detail});
 if(G.events.length>12)G.events.shift();
 return G.events.at(-1)
}
const cardIds=type=>D.filter(d=>d.type===type).map(d=>d.id);
const EDITION=370;
// 점수와 카드 순환에 쓰는 값. 화면의 설명도 여기서 읽는다.
const RULE={goal:5,common:3,field:2,free:true,help:2,gap:2,guard:3};
const privateIds=Object.freeze(cardIds('개인 미션')),sharedIds=Object.freeze(cardIds('공통 미션'));
const futureIds=Object.freeze(cardIds('미래 개변'));
if(D.some((d,i)=>i!==d.id)||privateIds.length!==8||sharedIds.length!==8||futureIds.length!==14||
   D.some(d=>d.type==='특수'&&d.dirt>1||[18,39].includes(d.key)&&d.dirt!==0))
 throw Error('카드 목록이 맞지 않습니다. 최신 버전으로 새로고침해 주세요.');
const pickFrom=ids=>ids[random(ids.length)];
// Only a full, authoritative game may replace an invalid assignment. Never
// draw on a spectator's device, or fill in another player's hidden mission.
function ensureMissions(g){
 if(!sharedIds.includes(g.common))g.common=pickFrom(sharedIds);
 const used=new Set(),missing=[];
 for(const p of g.ps){
  if(!privateIds.includes(p.goal)||used.has(p.goal))missing.push(p);
  else used.add(p.goal)
 }
 if(missing.length){
  const pool=shuffle(privateIds.filter(c=>!used.has(c)));
  for(const p of missing)p.goal=pool.pop()
 }
}
// Stable per-type keys travel alongside deck positions. Create these only
// after masking the other seats, and remove them before AI evaluation.
function withMissionCodes(g){
 return {...g,missionCodes:{shared:key(g.common),personal:g.ps.map(p=>p.goal==null?null:key(p.goal))}}
}
function decodeMissions(g,seat=null){
 const codes=g.missionCodes;delete g.missionCodes;
 const full=seat===null;
 const read=(pool,code,ref)=>pool.find(c=>key(c)===code)??(full&&pool.includes(ref)?ref:null);
 g.common=read(sharedIds,codes?.shared,g.common);
 for(const p of g.ps){
  p.goal=full||g.done||p.id===seat?read(privateIds,codes?.personal?.[p.id],p.goal):null
 }
 if(full)ensureMissions(g);
 return sharedIds.includes(g.common)&&g.ps.every(p=>
  !full&&!g.done&&p.id!==seat?p.goal===null:privateIds.includes(p.goal))
}
const normalDeck=D.filter(d=>d.key<=110).map(d=>d.id);
const orderOfRound=()=>seq(G.ps.length).map(i=>P((G.lead+i)%G.ps.length));
const changeNames=['최초 시간 개변','두 번째 시간 개변'],bonusValues=[2,2],DOMAIN=4;
// 카드에 0 AP라고 적힌 방해·특수·사전 방어 카드는 행동력을 쓰지 않는다.
const costFree=c=>c!=null&&D[c].price.startsWith('0 AP');
// 차례마다 처음 쓰는 1 AP 카드 한 장은 행동력을 쓰지 않는다. 워프 카드(타임워프, 자유 좌표)는 빼고 센다.
const freeCard=c=>c!=null&&!!G.free&&!costFree(c)&&key(c)<68;
// 1라운드 첫 바퀴에는 아무도 워프할 수 없다.
const firstLap=()=>G.serial<=G.ps.length;
// 2인전만 선공 18개, 후공 15개. 3·4인전은 선공 15개에서 한 개씩 늘어난다.
const startMoney=(n,seat)=>n===2?(seat?15:18):15+seat;
function scoreBonuses(badges){return badges.reduce((n,yes,i)=>n+(yes?bonusValues[i]:0),0)}
function noteChange(p){
 p.changed=(p.changed|0)+1;
 const slot=G.first<0?0:G.second<0?1:-1;
 if(slot<0)return;
 if(slot===0)G.first=p.id;else G.second=p.id;
 if(!G.simulation)log(p.name+' · '+changeNames[slot]+' 달성 · +'+bonusValues[slot]+'점')
}
function fresh(names,solo,aiSeats=null,levels=[],online=false){
 if(!solo&&!online)throw Error("온라인 대전은 방에서 시작하세요.");
 let n=names.length,goals=shuffle(privateIds.slice()),lead=random(n),selected=shuffle(seq(7)).slice(0,n*2-1).sort((a,b)=>a-b).concat(7);
 G={edition:EDITION,solo,slots:[],rewind:null,path:seq(8),stock:60,branchBag:[],cycle:-1,fx:0,events:[],round:1,serial:0,lead,turn:lead,step:0,log:[],deck:shuffle(normalDeck.slice()),dis:[],changes:shuffle(futureIds.slice()),used:[],pool:shuffle(seq(60)),common:pickFrom(sharedIds),legacy:0,first:-1,second:-1,queue:[],done:false,
 es:seq(8).map(id=>({id,inPlay:selected.includes(id),destroyed:false,early:selected.slice(0,2).includes(id),tiles:[],alt:false,seen:[],ruled:[],king:-1,until:0})),
 ps:names.map((name,i)=>({id:i,name,ai:aiSeats?!!aiSeats[i]:solo&&i!==0,money:startMoney(n,(i-lead+n)%n),dirt:0,hand:[],goal:goals.pop(),e:7,x:6,lost:0,next:[],lock:[],shield:false}))};
 ensureMissions(G);
 for(const p of G.ps)p.level=p.ai?(['easy','hard'].includes(levels[p.id])?levels[p.id]:'normal'):null;
 for(let p of G.ps) p.hand=[68,110].map(k=>remove(G.deck,G.deck.find(c=>key(c)===k)));
 G.ps.forEach(p=>draw(p,3));openEra(7);reveal();startTurn()
}
function openEra(e){if(!E(e).inPlay||E(e).destroyed||E(e).tiles.length)return;E(e).tiles=seq(6).map(freeTile);log(ename(e)+' 공개')}
function reveal(){let a=timeline().filter(e=>!e.tiles.length);if(a.length)openEra(a[random(a.length)].id)}
function refillDeck(){
 if(!G.deck.length&&G.dis.length)G.deck=G.simulation?G.dis.splice(0):shuffle(G.dis.splice(0))
}
function deal(){if(G.simulation){if(G.deck.length)return G.deck.pop();if(G.dis.length){G.dis.pop();return -1}return}refillDeck();return G.deck.pop()}
function draw(p,n){for(let i=0;i<n;i++){let c=deal();if(c!=null)p.hand.push(c)}}
function use(p,c){G.dis.push(remove(p.hand,c))}
function decay(t){if(t.v<=0){t.v=0;t.owner=-1;t.guard=[]}}
function dirt(p,n){if(n>0&&p.shield)return;p.dirt=Math.max(0,p.dirt+n)}
// One public board snapshot per turn position. At the next visit to the
// same slot it becomes the rollback point. No hands or decks are captured.
function rememberTurn(){
 const old=G.slots[G.step];
 G.rewind=old?.round===G.round-1?old:null;
 const eras={};
 for(const e of timeline())eras[e.id]={
  alt:e.alt,king:e.king,remaining:Math.max(0,e.until-G.round+1),
  tiles:e.tiles.map(t=>({...t,guard:t.guard.slice()}))
 };
 G.slots[G.step]={round:G.round,eras,legacy:G.legacy};
 if(G.step===0)log(G.round+'라운드 순서 · '+orderOfRound().map(p=>p.name).join(' → ')+' · 두 바퀴')
}
function startTurn(){
 G.serial++;let p=now();G.ap=3;G.bonus=false;G.free=RULE.free;p.shield=false;p.lock=p.next;p.next=[];
 for(let e of G.es)for(let t of e.tiles){if(t.block===p.id)delete t.block;if(t.owner===p.id)t.guard=t.guard.filter(k=>k!==56)}
 if(p.lock.includes(13))G.ap--;
 if(p.help){G.ap+=p.help;log(p.name+' · 지역이 가장 적어 행동력 +'+p.help);p.help=0}
 rememberTurn();
 if(p.lost===2){p.lost=1;G.ap=0;G.free=false;log(p.name+' · 시간미아가 되어 한 차례 휴식');return}
 if(p.lost===1){returnPast(p)}
 log((p.name==='나'?'내':p.name+'의')+' 차례 · '+ename(p.e))
}
function returnPast(p){
 let dst=previousOpen(p.e);p.e=dst?.id??7;p.x=6;p.lost=0;log(p.name+' · '+ename(p.e)+' 중앙으로 복귀')
}
function finish(){
 let n=G.ps.length;
 if(++G.step===2*n){
 if(G.round>=lastRound()){G.done=true;log(lastRound()+'라운드 종료');return}
 G.step=0;for(let p of G.ps)draw(p,2);
 // 지역이 가장 적은 사람은 다음 라운드 첫 차례에 행동력을 더 받는다. 모두 같으면 아무도 받지 않는다.
 {const r=G.ps.map(p=>owned(p).length),low=Math.min(...r),top=Math.max(...r);for(const p of G.ps)p.help=r[p.id]===low&&top-low>=RULE.gap?RULE.help:0}
 let order=seq(n).map(i=>P((G.lead+i)%n)).filter(alive);
 G.lead=order.sort((a,b)=>timePos(b.e)-timePos(a.e)||a.money-b.money)[0]?.id??G.lead;
 G.round++;reveal()
 }
 G.turn=(G.lead+G.step)%n;startTurn()
}
function check(){
 for(let e of G.es){
 if(!e.tiles.length)continue;
 // 예전 저장 기록에는 ruled가 없다. 이미 지배된 적이 있는 시대로 본다.
 e.ruled??=[...new Set([...e.seen,...(e.king>=0?[e.alt]:[])])];
 let king=e.king;if(king>=0&&list(P(king),e.id).length>=3)continue;
 let p=G.ps.find(o=>list(o,e.id).length>=3);
 e.king=p?.id??-1;
 if(king>=0)log(P(king).name+' · '+ename(e.id)+' 지배권 상실');
 if(!p)continue;
 // 오염 +3은 그 시대(시대의 면)를 게임에서 처음 지배한 때에만 붙는다. 되찾거나 빼앗아 지배하면 오르지 않는다.
 const debut=!e.ruled.includes(e.alt);
 if(debut){e.ruled.push(e.alt);if(!p.shield)G.queue.push({kind:'taint',who:p.id,e:e.id})}
 log(p.name+' · '+ename(e.id)+' 지배!'+(debut?' 오염 +'+(p.shield?0:3):''));
 if(e.id===7||e.seen.includes(e.alt))continue;
 e.seen.push(e.alt);
 let cards=seq(2).map(()=>{if(!G.changes.length)G.changes=shuffle(G.used.splice(0));return G.changes.pop()}).filter(c=>c!=null);
 G.queue.push({kind:'change',who:p.id,from:e.id,cards})
 }
}
const commonCards=()=>sharedIds.includes(G.common)?[G.common]:[],usesMission=k=>commonCards().some(c=>key(c)===k);
// Missions are revealed at settlement. The AI models possible end positions separately.
function didMission(c,s){
 switch(key(c)){
  case 140:return s.pairs>=2;
  case 141:return s.r>=3&&s.p.dirt<=3;
  case 142:return s.colors>=4;
  case 143:return s.away>0;
  case 152:return s.best>=4;
  case 153:return s.r>=3&&s.p.money>=10;
  case 154:return (s.p.changed|0)>=2;
  case 155:return s.forts>=3;
  default:return false
 }
}
function stats(p){
 let counts=G.es.map(e=>list(p,e.id).length),tiles=owned(p),r=tiles.length,d=domains(p).length,col=seq(5).map(i=>tiles.filter(t=>t.id%5===i).length),best=Math.max(...col),colors=col.filter(Boolean).length;
 let goal=!!G.done&&privateIds.includes(p.goal)&&[d>=2,domains(p).some(e=>e.early),colors===5,counts.filter(Boolean).length>=3,tiles.filter(t=>t.v>=6).length>=3,d>=1&&p.dirt<=2,counts[7]>=2&&r-counts[7]>=2,best>=3][key(p.goal)-132],
 data={p,r,best,colors,pairs:counts.filter(n=>n>=2).length,away:domains(p).filter(e=>e.id!==7).length,forts:tiles.filter(t=>t.v>=5).length},
 achieved=G.done?commonCards().filter(c=>didMission(c,data)):[];
 return {...data,expert:fieldWins(p,fieldMask(p,tiles)),d,goal,mission:achieved.length>0,achieved,col}
}
function rank(){
 let a=G.ps.map(stats);
 for(let s of a){
 let badges=[G.first===s.p.id,G.second===s.p.id];
 s.badges=badges;s.total=s.r+s.d*DOMAIN+RULE.goal*s.goal+RULE.common*s.achieved.length+scoreBonuses(badges)+RULE.field*s.expert.length
 }
 return a.sort((a,b)=>b.total-a.total||b.d-a.d||b.r-a.r)
}
function combos(xs,max){let out=[];function walk(a,i){if(a.length)out.push(a);if(a.length<max)for(let j=i;j<xs.length;j++)walk(a.concat(xs[j]),j+1)}walk([],0);return out}
function warps(p,card){
 const k=key(card),a=[],normal=card==null||k===68||k===110||k===31,gate=k===68?card:has(p,68);
 if(firstLap()||p.lock.includes(9)||(p.dirt>=4&&k!==31)||normal&&gate==null)return a;
 for(const e of timeline()){
  const to=e.id;
  if(!e.tiles.length||to===p.e||k===28&&!later(p.e,to)||k===29&&to!==7)continue;
  const gap=distance(p.e,to);let cost=later(p.e,to)?gap:0;
  if(k===28){if(gap>1)continue;cost=0}
  if(cost>p.money)continue;
  const add=coord=>a.push({type:'warp',to,cost,card:normal&&k!==31?undefined:card,gate:normal?gate:null,coord,
   label:ename(to)+' · 토큰 '+cost+'개'+(normal?coord==null?' · 타임워프 1장':' · 타임워프 + 자유 좌표':'')});
  if(!normal){add(null);continue}
  if(gap===1&&k!==110)add(null);
  const free=k===110?card:has(p,110);
  if(free!=null&&(gap>1||k===110))add(free)
 }
 return a
}
function bid(p,x,c){
 let t=tile(p.e,x),mine=t?.owner===p.id;
 if(!t||frozen(E(p.e))||p.dirt>=7||!mine&&t.guard.includes(56))return;
 let mult=key(c)===36?2:1,min=mine?1:Math.floor(t.v/mult)+1,max=Math.min(p.money,mult===2?5:Infinity);
 if(max<min)return;
 return {type:'bid',card:c,x,min,max,n:min,mult,label:loc(p.e,x)+' · '+(mine?'강화':'투자')+' '+min+'개부터'}
}
function moves(p=now()){
 if(!G.ap||p.lost)return [];
 let a=[],x=p.x;
 for(let j=0;j<=6;j++)if(!p.lock.includes(14)&&adj(x,j)&&!blocked(p,p.e,j))a.push({type:'move',x:j,label:loc(p.e,j)});
 let b=bid(p,x);if(b)a.push(b);
 if(!p.lock.includes(15))a.push({type:'money',label:'토큰 +3'});
 if(G.deck.length||G.dis.length)a.push({type:'draw',label:'카드 +2'});
 if(p.dirt)a.push({type:'clean',label:'정화 −2'});
 return a.concat(warps(p))
}
function plays(c){
 let p=now(),e=E(p.e),x=p.x,t=e.tiles[x],k=key(c),a=[],mine=list(p,p.e),isMine=t?.owner===p.id;
 if(!G.ap&&!costFree(c)&&!freeCard(c)||p.lost||!p.hand.includes(c)||k>=45&&k<56||(p.dirt>=7||frozen(e))&&([27,32,33,34,35,36,37,38].includes(k)))return [];
 if(k>=68||k>=28&&k<=31)return warps(p,c);
 let add=(label,o={})=>a.push({type:'card',card:c,label,...o});
 let opp=G.ps.filter(q=>q!==p&&alive(q)&&q.e===p.e),targets=seq(6).filter(j=>e.tiles[j].owner>=0&&e.tiles[j].owner!==p.id&&!e.tiles[j].guard.includes(56));
 if(k<=8){
 if(k===3){for(let xs of combos(targets,3))add(xs.map(j=>loc(p.e,j)).join(' / '),{xs});return a}
 for(let j of targets){
 let u=e.tiles[j];
 if(k===4&&x!==j||k===5&&u.owner!==e.king||k>=6&&u.id%5!==8-k)continue;
 add(loc(p.e,j)+' · '+P(u.owner).name+' '+u.v,{xs:[j]})
 }
 }else if(k===10){for(let j of seq(6))if(e.tiles[j].block==null&&!e.tiles[j].guard.includes(56))add(loc(p.e,j),{x:j})}
 else if(k<20){
 for(let q of opp){
 if(k===18&&p.dirt<1||k===11&&!exileOptions(q).length||k===13&&q.robbed===G.round||k===16&&!q.money||k===17&&!q.hand.length||q.next.includes(k))continue;
 if(k===12){for(let j of seq(7))if(adj(q.x,j)&&!blocked(q,p.e,j))add(q.name+' · '+loc(q.e,j),{q:q.id,x:j});continue}
 let max=k===16?Math.min(3,q.money):k===18?Math.min(p.dirt,2):1;
 add(q.name,{q:q.id,min:1,max,n:max})
 }
 }else if(k===24||k===56||k===59){
 for(let j of seq(6)){let u=e.tiles[j];if(u.owner===p.id&&!u.guard.includes(k))add(loc(p.e,j)+' · '+u.v,{x:j,...(k===24?{min:1,max:u.v,n:u.v}:{})})}
 }else if(k===26||k===27){
 for(let j of seq(7))if(!p.lock.includes(14)&&x!==j&&!blocked(p,p.e,j)){
 if(k===26)add(loc(p.e,j),{x:j});else{let b=bid(p,j,c);if(b)a.push(b)}}
 }else if(k===36){let b=bid(p,x,c);if(b)a.push(b)}
 else if(k===37){
 for(let i of seq(6))for(let j of seq(6))if(i!==j&&e.tiles[i].owner===p.id&&e.tiles[j].owner===p.id)add(loc(p.e,i)+' → '+loc(p.e,j),{x:i,to:j,n:1,min:1,max:e.tiles[i].v})
 }else if(k===38){
 if(t&&targets.includes(x)&&t.v<=5)a.push({type:'bid',card:c,x,n:0,fixed:t.v+1,label:loc(p.e,x)+' · 영향력 '+(t.v+1)})
 }else{
 if([32,33,57].includes(k)&&!isMine||k===57&&t.guard.includes(k)||k===34&&!mine.length||k===35&&t?.owner!==-1||(k===39||k===40)&&G.bonus||k===40&&p.money<2||(k===44||k===25)&&!G.deck.length&&!G.dis.length||k===58&&p.shield)return a;
 add(D[c].name+' 사용')
 }
 return a
}
function execute(a){
 let p=now(),e=E(p.e),t=e.tiles[p.x],c=a.card,k=key(c),u=e.tiles[a.x],q=P(a.q),name=p.name+' · ';
 if(a.type==='end'){finish();return}
 if(freeCard(c))G.free=false;else if(!costFree(c))G.ap--;
 if(c!=null){eventCard(p,c,a.q!=null?P(a.q).name:ename(p.e));// Resolve searches and draws before the card can return from the discard pile.
 if(k===25||k===44)remove(p.hand,c);else use(p,c);
 log(name+D[c].name);dirt(p,D[c].dirt)}
 switch(a.type){
 case 'move':p.x=a.x;log(name+loc(p.e,a.x)+' 이동');break;
 case 'money':p.money+=3;log(name+'토큰 +3');break;
 case 'clean':dirt(p,-2);log(name+'정화 −2');break;
 case 'draw':draw(p,2);log(name+'카드 2장 뽑기');break;
 case 'warp':
 if(a.gate!=null){use(p,a.gate);if(a.coord!=null)use(p,a.coord)}
 if(c==null)dirt(p,1);p.money-=a.cost;p.e=a.to;p.x=6;
 log(name+ename(a.to)+' 워프 · 토큰 −'+a.cost);
 if(p.e===7&&G.legacy){p.money+=G.legacy;log(name+'보급 +'+G.legacy);G.legacy=0}break;
 case 'bid':{
 if(k===27)p.x=a.x;
 let v=a.fixed??a.n*a.mult;
 p.money-=a.n;
 log(name+loc(p.e,a.x)+' · 영향력 '+v+' 행사');
 if(u.owner<0||u.owner===p.id){u.owner=p.id;u.v+=v}
 else G.queue.push({kind:'bid',who:u.owner,by:p.id,x:a.x,v,e:p.e});break
 }
 case 'card':
 if(k<=8){
 for(let j of a.xs){let r=e.tiles[j],loss=[r.v,Math.ceil(r.v/2),5,2,8,5,5,5,5][k];
 G.queue.push({kind:'hit',who:r.owner,by:p.id,k,x:j,e:p.e,loss:Math.min(r.v,loss),group:G.serial+'-'+G.log.length})}
 }else if(k===10){
 let id=u.owner>=0&&u.owner!==p.id?u.owner:G.ps.find(o=>o.id!==p.id&&o.e===p.e&&o.x===a.x&&alive(o))?.id;
 if(id==null)u.block=p.id;else G.queue.push({kind:'hit',who:id,by:p.id,k,x:a.x,e:p.e})
 }else if(k<=19){
 G.queue.push({kind:'hit',who:q.id,by:p.id,k,x:a.x,e:p.e,n:a.n});
 if(k===13)q.robbed=G.round
 }else switch(k){
 case 20:p.money+=8;break;
 case 21:p.money+=5;break;
 case 22:p.money+=Math.min(8,owned(p).length);break;
 case 23:p.money+=Math.min(12,4*domains(p).length);break;
 case 24:p.money+=a.n;u.v-=a.n;decay(u);break;
 case 25:{
  const cards=seq(5).map(deal).filter(v=>v!=null);
  G.dis.push(c);
  if(cards.length)G.queue.push({kind:'pick',who:p.id,cards,left:Math.min(2,cards.length)});
  break
 }
 case 26:p.x=a.x;break;
 case 32:case 33:t.v+=k===32?5:10;break;
 case 34:list(p,p.e).forEach(r=>{r.v+=3});break;
 case 35:t.owner=p.id;t.v=4;break;
 case 37:u.v-=a.n;decay(u);e.tiles[a.to].v+=a.n;break;
 case 39:case 40:if(k===40)p.money-=2;G.ap+=k===40?3:2;G.bonus=true;break;
 case 41:dirt(p,-4);break;
 case 42:p.dirt=0;break;
 case 43:p.money+=Math.min(10,p.dirt-1);break;
 case 44:refillDeck();G.dis.push(c);if(G.deck.length)G.queue.push({kind:'search',who:p.id});break;
 case 56:case 59:u.guard.push(k);break;
 case 57:t.guard.push(k);break;
 case 58:p.shield=true;break;
 }
 }
 check();settle()
}
// The defended tile may be in a different era from the defender's pawn.
function defenseInfo(t,p){
 const base=tile(t.e,t.x).v,need=t.v-base,limit=Math.min(5,p.money);
 const blockedBy=frozen(E(t.e))?'역사의 정체로 강화할 수 없습니다.':p.dirt>=7?'시간오염이 7 이상이어서 강화할 수 없습니다.':
  need>5?'필요한 증원량이 한도인 5개를 넘습니다.':'';
 return {base,need,limit,blockedBy,canAdd:!blockedBy&&need<=limit,canResist:!blockedBy}
}
function canReflect(t){
 const k=t.k,p=P(t.by);
 if(k<9||k===10||p.next.includes(k))return false;
 if(k===11)return !!exileOptions(p).length;
 if(k===12)return adj(p.x,t.x)&&!blocked(p,t.e,t.x);
 if(k===13)return p.robbed!==G.round;
 if(k===16)return p.money>0;
 if(k===17)return p.hand.length>0;
 if(k>=18)return !p.shield;
 return true
}
function reaction(t,p){
 const k=t.k,opts=[],bidInfo=t.kind==='bid'?defenseInfo(t,p):null;
 for(const c of p.hand){
  const b=key(c);let min=1,max=1;
  if(bidInfo){
   if(b===47&&bidInfo.canAdd){min=bidInfo.need;max=bidInfo.limit}
   else if(b>=45&&b<=55&&![48,55].includes(b)&&bidInfo.canResist&&bidInfo.need<=RULE.guard){min=max=0}
   else if(!(b===48&&bidInfo.canResist||b===55&&bidInfo.need>0))continue
  }else if(t.kind==='lost'){if(b!==53)continue}
  else if(t.kind==='taint'){if(b!==52)continue}
  else if(t.kind==='hit'){
   if(t.used||t.noDefense)continue;
   if(!(b===45||b===46&&canReflect(t)||b===49&&k<=8||b===50&&(k<=8||k===16)||b===51&&[13,15,17].includes(k)||b===52&&k>=18||b===54&&[9,10,11,12,14].includes(k)))continue
  }else continue;
  opts.push({card:c,min,max,n:min,label:D[c].name+(bidInfo&&!max?' · 영향력 +'+RULE.guard:'')})
 }
 return opts
}
const exileOptions=p=>timeline().filter(e=>e.tiles.length&&later(e.id,p.e));
const mutableFuture=from=>timeline().filter(e=>later(e.id,from)&&!e.protected);
const pastState=id=>G.rewind?.round===G.round-1?G.rewind.eras[id]:null;
function changeOptions(t){
 const a=[],futures=mutableFuture(t.from);
 for(const c of t.cards){
  const k=key(c);
  if(k===156){a.push({card:c,label:"무작위 시대 2개 추가 · 총 "+(timeline().length+2)+"개"});continue}
  if(k===149||k===150){
   const targets=futures.filter(e=>k===149?e.tiles.length:e.id!==7);
   if(targets.length)a.push({card:c,label:targets.map(e=>ename(e.id)).join(' · ')});
   continue
  }
  for(const e of futures){
   const open=!!e.tiles.length,nowEra=e.id===7,id=e.id;
   if(k===144){
    if(open)for(const xs of combos(seq(6).filter(x=>e.tiles[x].owner>=0&&e.tiles[x].owner!==t.who),2))a.push({card:c,e:id,xs,label:ename(id)+' · '+xs.map(x=>loc(id,x)).join(' / ')});
    continue
   }
   if(k===128&&open){
    for(const xs of combos(seq(6),3))a.push({card:c,e:id,xs,label:ename(id)+' · '+xs.map(x=>loc(id,x)).join(' / ')});
    continue
   }
   if(k===122||(k===124&&pastState(id))||
    (k===126&&!open)||(k===130&&nowEra)||
    (k===145&&open&&peopleAt(id).length&&previousOpen(id))||(k===146&&open&&e.tiles.some(t=>t.v>0))||
    (k===147&&open)||(k===148&&open)||(k===151&&!nowEra)){
    const saved=k===124?pastState(id):null;
    const extra=saved?' → '+(G.round-1)+'R '+eraTitle(e,saved.alt)+(saved.tiles.length?' · 점령 '+saved.tiles.filter(t=>t.owner>=0).length+'곳':' · 미공개'):
     k===122?' · 영구 보호':k===145?' → '+ename(previousOpen(id).id):'';
    a.push({card:c,e:id,label:ename(id)+(open?'':' (미공개)')+extra})
   }
  }
 }
 return a.length?a:[{pass:true,label:'선택할 대상이 없어 개변을 종료합니다.'}]
}
function renewTiles(e,xs){
 const returned=[];
 for(const x of xs){
  const old=e.tiles[x],next=freeTile();returned.push(old.id);
  if(old.block!=null)next.block=old.block;e.tiles[x]=next
 }
 G.pool.push(...returned);shuffle(G.pool)
}
// Claim a distinct physical tile of the same type, even if the old copy
// has since been drawn elsewhere. Never take a tile from another era.
function matchingTile(id){
 if(G.pool.includes(id))return remove(G.pool,id);
 const kind=id%20;
 if(!G.pool.some(x=>x%20===kind))expandSupply();
 return remove(G.pool,G.pool.find(x=>x%20===kind))
}
function displace(e){
 for(let i=0;i<G.ps.length;i++){
  const o=P((G.turn+i)%G.ps.length);
  if(o.e===e.id&&alive(o))G.queue.push({kind:'lost',who:o.id,e:e.id})
 }
}
function restoreEra(e){
 const saved=pastState(e.id);
 if(!saved||e.protected||e.destroyed)return;
 const disappears=e.tiles.length&&(!saved.tiles.length||e.alt!==saved.alt);
 G.pool.push(...e.tiles.map(t=>t.id));
 e.tiles=saved.tiles.map(t=>({...t,id:matchingTile(t.id),guard:t.guard.slice()}));
 shuffle(G.pool);
 e.alt=saved.alt;e.king=saved.king;e.until=saved.remaining?G.round+saved.remaining-1:0;
 if(e.id===7)G.legacy=G.rewind.legacy;
 if(disappears)displace(e);
 log(ename(e.id)+' · '+(G.round-1)+'라운드 '+(G.step+1)+'번째 차례 시작 상태로 복원'+(e.tiles.length?'':' · 미공개'))
}
function replaceEra(e,permanent=false){
 if(e.protected||e.id===7||e.destroyed)return;
 const old=ename(e.id),open=!!e.tiles.length;
 for(const t of e.tiles)G.pool.push(t.id);
 e.tiles=[];e.king=-1;e.until=0;shuffle(G.pool);
 if(permanent)e.destroyed=true;
 else {e.alt=!e.alt;if(open)openEra(e.id)}
 log(old+(permanent?' 영구 파괴':' → '+ename(e.id)+' 교체'));
 if(open)displace(e)
}
function applyChange(t,a,p){
 G.used.push(...t.cards);
 if(a.pass){log('개변할 대상 없음');return}
 noteChange(p);
 const c=a.card,b=key(c),e=E(a.e),target=b===156?'새로운 시대 2개':e?ename(a.e):'미래 시대 전체';
 log(p.name+' · '+D[c].name+' / '+target);const event=eventCard(p,c,target);
 switch(b){
 case 122:e.protected=true;event.outcome=ename(e.id)+' · 개변으로부터 영구 보호';break;
 case 124:restoreEra(e);event.outcome=(G.round-1)+'라운드 '+(G.step+1)+'번째 차례 시작 상태로 복원';break;
 case 126:openEra(e.id);G.queue.unshift({kind:'seed',who:p.id,e:e.id});break;
 case 128:renewTiles(e,a.xs);break;
 case 130:G.legacy+=6;break;
 case 144:{
  for(const x of a.xs){const r=e.tiles[x];r.owner=p.id;r.v=1;r.guard=[]}
  const result=p.name+' · '+ename(e.id)+' 지역 '+a.xs.length+'곳 소유 · 각 영향력 1';
  event.outcome=result;log(result);break
 }
 case 145:{
  const to=previousOpen(e.id).id;
  for(const q of peopleAt(e.id)){q.e=to;q.x=6}
  log(ename(e.id)+' → '+ename(to)+' 중앙으로 강제 이동');break
 }
 case 146:for(const r of shuffle(e.tiles.slice()).sort((x,y)=>y.v-x.v).slice(0,2)){r.v=0;decay(r)}break;
 case 147:
  for(const r of e.tiles)if(r.id%5===2){r.v=0;decay(r)}
  for(const q of peopleAt(e.id))draw(q,2);
  break;
 case 148:e.until=G.round+1;break;
 case 149:
  for(const f of mutableFuture(t.from).filter(o=>o.tiles.length)){
   const x=random(6),r=f.tiles[x],old=r.v;
   if(r.guard.includes(59)&&old){remove(r.guard,59);log(ename(f.id)+' · 역사 보존 장치로 방어');continue}
   r.v-=3;decay(r);log(ename(f.id)+' · '+loc(f.id,x)+' 영향력 −'+(old-r.v))
  }
  break;
 case 150:for(const f of mutableFuture(t.from).filter(o=>o.id!==7))replaceEra(f);break;
 case 151:replaceEra(e,true);break;
 case 156:splitTimeline(t.from);break
 }
}
function choices(t=pending()){
 let p=P(t.who);
 if(t.kind==='change')return changeOptions(t);
 if(t.kind==='seed')return combos(seq(6),2).filter(xs=>xs.length===2).map(xs=>({xs,label:xs.map(x=>loc(t.e,x)).join(' / ')}));
 if(['pick','search','discard'].includes(t.kind))return (t.cards??(t.kind==='discard'?p.hand:G.deck)).map(c=>({card:c,label:D[c].name}));
 return [...reaction(t,p),{pass:true,label:'방어하지 않기'}]
}
function resolve(t,a){
 let p=P(t.who),c=a.card,b=key(c),k=t.k,s=P(t.by),u=E(t.e)?.tiles[t.x];
 if(t.kind==='discard'){use(p,c);return}
 if(t.kind==='search'){p.hand.push(remove(G.deck,c));shuffle(G.deck);return}
 if(t.kind==='pick'){
 p.hand.push(remove(t.cards,c));if(--t.left&&t.cards.length)G.queue.unshift(t);else G.deck.unshift(...t.cards);return
 }
 if(t.kind==='change'){applyChange(t,a,p);return}
 if(t.kind==='seed'){
  for(const x of a.xs){const tile=E(t.e).tiles[x];tile.owner=p.id;tile.v=1}
  log(p.name+' · '+ename(t.e)+' / '+a.xs.map(x=>loc(t.e,x)).join(', ')+' 점령');return
 }
 let fx;
 if(c!=null){fx=eventCard(p,c,t.kind==='bid'?ename(t.e)+' · '+loc(t.e,t.x):t.by!=null?P(t.by).name:ename(t.e));use(p,c);dirt(p,D[c].dirt);log(p.name+' · '+D[c].name)}
 if(t.kind==='lost'){
 if(b===53)returnPast(p);else {p.lost=2;log(p.name+' · 시간미아가 됨')}return
 }
 if(t.kind==='taint'){if(b!==52)dirt(p,3);return}
 if(t.kind==='bid'){
  const {base,need,blockedBy,canAdd}=defenseInfo(t,p);
  const added=b===47&&a.n?a.n:b===48?5:c!=null&&b!==55?RULE.guard:0,refund=b===55?Math.floor(base/2):0;
  if(b===47&&a.n)p.money-=added;
  u.v=base+added;
  const site=ename(t.e)+' · '+loc(t.e,t.x);
  if(t.v>u.v){
   p.money+=refund;
   u.owner=s.id;u.v=t.v;u.guard=[];
   const reason=blockedBy||(!canAdd?'증원에 쓸 토큰이 부족합니다.':'');
   const result='공격 '+t.v+' · 방어 '+base+(b===55?' · 토큰 '+refund+'개 회수':'');
   log(s.name+' · '+site+' 탈취 성공 · '+result+(b!==55&&reason?' · '+reason:''));
   if(fx)fx.outcome=result;
   // Public numbers only. A client may show a private explanation based on its own hand.
   if(reason)G.lastBid={id:(G.lastBid?.id||0)+1,who:p.id,site,need,reason,blocked:!!blockedBy}
  }else{
   const result='영향력 '+base+' + '+added+' = '+u.v+' · 공격 '+t.v+' · '+(t.v===u.v?'동률로 ':'')+'방어 성공';
   if(fx)fx.outcome=result;
   log(p.name+' · '+site+' · '+D[c].name+' · '+result)
  }
  return
 }
 if([45,50,51,52,54].includes(b))return;
 if(b===46){[s,p]=[p,s];if(k>=18&&p.shield)return}
 if(k<=8){
  for(const hit of t.hits||[t]){
   const r=tile(t.e,hit.x),loss=b===49?Math.floor(hit.loss/2):hit.loss;
   r.v-=loss;decay(r);log(p.name+' · '+loc(t.e,hit.x)+' 영향력 −'+loss+' · 남은 영향력 '+r.v)
  }
 }
 else if(k===10)u.block=s.id;
 else if(k===11){
  const options=exileOptions(p);
  if(!options.length)return;
  // The authoritative room draws exactly once. Planning never consumes the real draw.
  const to=options[G.simulation?0:random(options.length)];
  p.e=to.id;p.x=6;
  const outcome=p.name+' · '+ename(to.id)+' 중앙으로 추방';
  log(outcome);
  const event=fx||G.events.at(-1);
  if(event&&[11,46].includes(key(event.card)))event.outcome=outcome
 }
 else if(k===12)p.x=t.x;
 else if(k===16){let n=Math.min(t.n,p.money);p.money-=n;s.money+=n}
 else if(k===17){if(p.hand.length)use(p,p.hand[G.simulation?0:random(p.hand.length)])}
 else if(k===18){let n=Math.min(t.n,s.dirt);dirt(p,n);dirt(s,-n)}
 else if(k===19)dirt(p,3);
 else {if(k===13)p.robbed=G.round;p.next.push(k)}
}
function prevented(t){
 const p=P(t.who),region=t.k<=8||t.k===10;
 const g=region?tile(t.e,t.x).guard:[];
 const k=g.includes(57)?57:t.k<=8&&g.includes(59)?59:null;
 if(k==null&&!g.includes(56)&&!(p.shield&&t.k>=18))return false;
 if(k===59)remove(g,k);
 log(p.name+' · '+(region?loc(t.e,t.x)+' · ':'')+D[k??(region?56:58)].name+' 효과로 무효화');
 return true
}
function settle(){
 for(;;){
  const t=pending();
  if(!t){let p=G.ps.find(o=>o.hand.length>8);if(p)G.queue.push({kind:'discard',who:p.id});return}
  if(!['bid','hit','lost','taint'].includes(t.kind))return;
  const p=P(t.who);
  if(t.kind==='hit'&&!t.hits){
   if(t.group){
    // First resolve installed guards, then give each victim one reaction
    // covering every remaining tile targeted by the same card.
    const hits=[];
    G.queue=G.queue.filter(z=>{
     if(z.group!==t.group||z.who!==t.who)return true;
     if(!prevented(z))hits.push({x:z.x,loss:z.loss});
     return false
    });
    if(!hits.length)continue;
    Object.assign(t,hits[0],{hits});G.queue.unshift(t)
   }else if(prevented(t)){G.queue.shift();continue}
  }
  if(reaction(t,p).length)return;
  resolve(G.queue.shift(),{pass:true});check()
 }
}
function act(a){
 if(G.done)return;
 if(pending()){
  const t=pending();
  if(t.kind==='change'&&!changeOptions(t).some(z=>z.card===a.card&&z.e===a.e&&!!z.pass===!!a.pass&&JSON.stringify(z.xs)===JSON.stringify(a.xs)))return false;
  if(['bid','lost','hit','taint'].includes(t.kind)&&!a.pass){
   const allowed=reaction(t,P(t.who)).find(z=>z.card===a.card);
   if(!allowed||key(a.card)===47&&(!Number.isSafeInteger(a.n)||a.n<allowed.min||a.n>allowed.max))return false
  }
  resolve(G.queue.shift(),a);check();settle()
 }
 else {execute(a);settle()}
}


// AI evaluates only its hand, its mission, and public information.
// A search node is a private copy. No random draws, hidden reactions or
// future map information are sampled during planning.
function aiRoot(p){
 const unknown=n=>Array(n).fill(-1);
 return {...G,simulation:true,queue:[],log:[],events:[],used:[],pool:[],changes:unknown(12),
  deck:unknown(Math.min(16,G.deck.length)),dis:unknown(Math.min(16,G.dis.length)),
  ps:G.ps.map(q=>q===p?{...q}:{...q,hand:unknown(q.hand.length),goal:null})}
}
function aiBranch(g){
 const es=g.es.slice(),id=g.ps[g.turn].e,e=es[id];
 es[id]={...e,seen:e.seen.slice(),ruled:e.ruled?.slice(),tiles:e.tiles.map(t=>({...t,guard:t.guard.slice()}))};
 return {...g,es,ps:g.ps.map(q=>({...q,hand:q.hand.slice(),next:q.next.slice()})),
  log:[],events:[],queue:[],deck:g.deck.slice(),dis:g.dis.slice(),changes:g.changes.slice()}
}
function aiCounts(){
 const a=G.ps.map(p=>({p,r:0,d:0,best:0,strong:0,forts:0,colors:0,spread:0,pairs:0,early:0,away:0,
  col:[0,0,0,0,0],count:Array(G.es.length).fill(0),security:0,fieldBits:0}));
 for(const e of G.es){
  if(e.king>=0){const s=a[e.king];s.d++;if(e.early)s.early++;if(e.id!==7)s.away++}
  for(const t of e.tiles){
   if(t.owner<0)continue;
   const s=a[t.owner],n=++s.count[e.id],c=++s.col[t.id%5];
   if(t.v>0)s.fieldBits|=1<<(t.id%20);
   s.r++;if(n===1)s.spread++;if(n===2)s.pairs++;
   if(c===1)s.colors++;if(c>s.best)s.best=c;if(t.v>=6)s.strong++;if(t.v>=5)s.forts++;
   const secured=t.guard.includes(56);
   s.security+=.105*Math.min(5,t.v-1)+.027*Math.min(5,Math.max(0,t.v-6))+(secured? 0.56:t.guard.length? 0.18:0)
  }
 }
 for(const s of a){
  let p=s.p,d=p.dirt;
  s.goal=p.goal!=null&&p.id===(pending()?.who??G.turn)&&[s.d>=2,s.early>0,s.colors===5,s.spread>=3,s.strong>=3,s.d>=1&&d<=2,s.count[7]>=2&&s.r-s.count[7]>=2,s.best>=3][key(p.goal)-132];
  s.achieved=commonCards().filter(c=>didMission(c,s));
  s.base=RULE.field*fieldWins(p,s.fieldBits).length+s.r+DOMAIN*s.d+RULE.common*s.achieved.length+scoreBonuses([G.first===p.id,G.second===p.id]);
  s.badges=0
 }
 return a
}
function aiProgress(s){
 const k=key(s.p.goal),count=s.count;
 const priv=[Math.min(1,s.d/2),Math.max(...G.es.map(e=>e.early?Math.min(count[e.id],3)/3:0)),
  s.colors/5,Math.min(s.spread,3)/3,Math.min(s.strong,3)/3,s.d? 0.8:0,
  .25*Math.min(2,count[7])+Math.min(s.r-count[7],2)/4,Math.min(3,s.best)/3][k-132]||0;
 const common=commonCards().reduce((n,c)=>{
  let progress=0;
  switch(key(c)){
   case 140:progress=s.pairs/2;break;
   case 141:progress=s.r/3;break;
   case 142:progress=s.colors/4;break;
   case 143:progress=Math.max(...count.filter((_,i)=>i!==7))/3;break;
   case 152:progress=s.best/4;break;
   case 153:progress=.62*Math.min(1,s.r/3)+.38*Math.min(1,s.p.money/10);break;
   case 154:progress=s.p.changed>1?1:(s.p.changed|0)/2+.5*Math.max(0,...G.es.filter(e=>e.id!==7&&!e.seen.includes(e.alt)).map(e=>s.count[e.id]/3));break;
   case 155:progress=s.forts/3;break
  }
  return n+Math.min(1,progress)
 },0);
 return 4.6*priv+2.4*common+specialties.reduce((v,k)=>v+[0,.27,.86,0,0][fieldCount(s.p,k,s.fieldBits)],0)
}
function aiCardValue(c,p){
 const k=key(c),gate=has(p,68)!=null,coord=has(p,110)!=null;
 if(c===-1)return 3.8;
 if(k===68)return (gate&&p.hand.filter(d=>key(d)===68).length>1?2.1:6.4)+(coord?1:0);
 if(k===110)return (gate?6.1:3.1)-(p.hand.filter(d=>key(d)===110).length>1?2:0);
 if(k===27)return 12;
 if(k===39||k===40)return G.bonus?4:9;
 if(k===47||k===48)return k===47&&p.money<2?4:9.8;
 if(k===42||k===41)return p.dirt>=4?8:3.8;
 if([20,21,22,23,43].includes(k))return p.money<6?8:3.2;
 if(k===44||k===45||k===3||k===36||k===38)return 7.6;
 if([0,2,5,25,28,30,33,34,35,46,57].includes(k))return 5.5;
 if([10,11,12,15,24,37,50,51,54,55].includes(k))return 1.2;
 return 3.4
}
function aiPosition(s,hard){
 const p=s.p,e=E(p.e),n=s.count[p.e];
 if(frozen(e))return -1.4;
 let best=0;
 for(let x=0;x<6;x++){
  const t=e.tiles[x];if(t.owner===p.id||t.guard.includes(56)||blocked(p,p.e,x)&&x!==p.x)continue;
  const cash=p.money>t.v?1:p.money+3>t.v? 0.42:.07;
  const value=1+(n===2&&e.king!==p.id?1.3:0)+(t.owner>=0? 0.48:0)+(t.owner===e.king&&e.king>=0? 0.6:0)
    +(!s.col[t.id%5]&&key(p.goal)===134? 0.75:0);
  best=Math.max(best,value*cash*(x===p.x?1:adj(x,p.x)? 0.38:.17))
 }
 const future=n===0&&e.king<0&&e.id!==7?1.05:n===1? 0.65:n===2? 0.9:0;
 return (.75*best+future+(e.early&&key(p.goal)===133&&!s.early? 0.8:0))*(p.dirt>=7? 0.36:1)*(hard?1:.85)
}
function aiScore(ctx){
 const {id,hard,final,weights}=ctx,a=aiCounts(),s=a[id],p=s.p;
 let score=0;
 for(const q of a){
  const mine=q===s,b=q.p;
  const points=q.base+(mine&&q.goal?RULE.goal:0);
  let v=points+q.badges*(final?1:.20+.05*G.round);
  if(!final){
   // A mission that can be regained by cleansing should not paralyse expansion.
   for(const c of q.achieved)v-=[141,153].includes(key(c))?3.9:1.2;
   if(mine&&q.goal)v-=key(p.goal)===137?6.6:2.8;
   if(mine)v+=aiProgress(q)*(hard?1:.65);
   v+=q.security*(mine&&hard?1.09:.82);
   for(const e of G.es){
    const n=q.count[e.id];if(!n)continue;
    if(n===2&&e.king!==b.id)v+=(e.king<0?1.78:.75)+(e.id!==7&&!e.seen.includes(e.alt)? 0.68:0);
    if(n>=4&&e.king===b.id)v+=.6;
    if(n===3&&e.king===b.id&&hard&&!frozen(e)){
     let weak=0;
     for(const other of G.ps)if(other.id!==b.id&&alive(other)&&other.e===e.id&&other.dirt<7){
      for(let j=0;j<6;j++){const t=e.tiles[j];if(t.owner===b.id&&other.money>t.v&&!t.guard.includes(56))
       weak=Math.max(weak,(j===other.x?1.2:.68)+.14*Math.max(0,5-t.v))}
     }
     v-=weak
    }
   }
   v+=.32*Math.min(b.money,4)+.145*Math.min(7,Math.max(0,b.money-4))+.032*Math.min(10,Math.max(0,b.money-11));
   v-=.095*b.dirt+(b.dirt>=4? 0.44:0)+(b.dirt>=7? 0.95:0);
   if(mine){
    let cards=0;for(const c of b.hand)cards+=aiCardValue(c,b);
    v+=Math.min(cards,32)*.057+Math.min(17,Math.max(0,cards-32))*.015+aiPosition(q,hard);
    if(b.shield)v+=.18
   }else v+=.19*b.hand.length-.58*b.next.length
  }else v+=.006*q.d+.0003*q.r;
  score+=mine?v:-v*weights[b.id]
 }
 return score
}
function aiActions(p,hard){
 const keys=new Set(),actions=moves();
 for(const c of p.hand){
  const k=key(c);if(c<0||k>=68||keys.has(k)||k>=45&&k<56)continue;
  keys.add(k);actions.push(...plays(c))
 }
 const out=[],e=E(p.e),danger=G.ps.some(q=>q!==p&&alive(q)&&q.e===p.e&&q.dirt<7);
 for(const a of actions){
  const t=e.tiles[a.x],k=key(a.card);
  if(a.type==='bid'&&a.min!=null){
   const own=t.owner===p.id,base=own?t.v:0;
   const amounts=new Set([a.min]);
   const target=v=>amounts.add(Math.max(a.min,Math.min(a.max,Math.ceil((v-base)/a.mult))));
   target(danger?4:2);
   if(usesMission(155))target(5);
   if(key(p.goal)===136||hard)target(6);
   if(hard&&t.owner>=0&&!own&&P(t.owner).hand.length)target(t.v+6);
   if(hard&&danger&&t.owner!==p.id&&G.round>=7)target(10);
   for(const n of amounts)out.push({...a,n});
   continue
  }
  if(k===24||k===37){
   const spare=t.v-1;if(spare>0)out.push({...a,n:spare});
   if(k===37&&spare>1)out.push({...a,n:Math.max(1,Math.floor(spare/2))});
   continue
  }
  if(a.type==='draw'&&p.hand.length>=7)continue;
  out.push(a)
 }
 return out
}
// 보통은 형세를 조금씩 잘못 본다. 값이 클수록 약해진다
const BLUR=2;
function aiPlan(p,hard){
 const real=G,id=p.id,final=G.round===lastRound()&&G.step>=G.ps.length;
 const base=aiCounts(),leader=Math.max(...base.filter(s=>s.p!==p).map(s=>s.base+s.badges));
 const weights=base.map(s=>G.ps.length===2?(hard?1:.67):(hard? 0.42+.5*Math.max(0,1-(leader-s.base-s.badges)/10):.44));
 const ctx={id,hard,final,weights},root=aiRoot(p);
 const width=hard?12:4,depth=hard?G.ap+Number(!G.bonus)+Number(!!G.free):Math.min(2,G.ap+Number(!!G.free));
 let answer={type:'end'},peak=aiScore(ctx)+(final? 0.000001:-.001),beam=[{g:root,extra:0}],bestPath=-Infinity;
 try{
  for(let step=0;step<depth&&beam.length;step++){
   const next=[];
   for(const node of beam){
    G=node.g;
    const me=now(),options=aiActions(me,hard);
    for(const a of options){
     const k=key(a.card),old=node.g.es[me.e].tiles[a.x],steal=a.type==='bid'&&old.owner>=0&&old.owner!==id;
     G=aiBranch(node.g);
     act(a);
     let extra=node.extra;
     // Unknown cards are valued as opportunities, never read from the real piles.
     for(const t of G.queue){
      if(t.kind==='change'){
       noteChange(P(t.who));
       extra+=(t.who===id?1:-weights[t.who])*(final?1.15:2.55)
      }
      if(t.kind==='search'||t.kind==='pick')extra+=final? 0.1:t.kind==='search'?1.3:1.23
     }
     G.queue=[];
     if(steal&&hard&&P(old.owner).hand.length&&(a.fixed??a.n*a.mult)<=old.v+5&&P(old.owner).dirt<7)
      extra-=.45+(G.round>=6? 0.55:0);
     if(!final){
      if(k===13)extra+=.51;
      // 상대가 되돌아오는 데 쓰는 행동과 카드의 값. 위치만 봐서는 드러나지 않는다.
      if(k===11)extra+=.6;
      if(k===12&&P(a.q).x<6)extra+=.35;
      if(k===10&&tile(me.e,a.x).owner===id&&peopleAt(me.e).length>1)extra+=.35;
      if(k===14&&P(a.q).x===6)extra+=.48;
      if(k===19&&P(a.q).dirt>=7)extra+=.43;
      if(k===39||k===40)extra+=.65;
      if(a.type==='warp'){
       const dst=E(a.to),src=E(me.e),foes=peopleAt(dst.id).length-1;
       const open=dst.tiles.filter(t=>t.owner<0).length,here=list(me,me.e).length;
       if(dst.king===id)extra-=.65;
       if(!node.warped&&G.round<8&&!foes&&open>=3&&!frozen(dst)&&now().money>=2&&dst.king<0){
        const flee=G.ps.some(q=>q.id!==id&&q.e===src.id&&alive(q));
        const initiative=dst.id!==7&&!dst.seen.includes(dst.alt);
        extra+=(hard?1:.5)*((initiative?1.85:.55)+(initiative&&G.first<0?1.15:0)+(flee?1.4:0)+(src.king===id?1.15:0)-(here===2&&src.king!==id?3.6:0))
       }
      }
     }
     const first=node.first||a;
     const value=aiScore(ctx)+extra+(hard?0:(Math.random()+Math.random()-1)*BLUR),remaining=G.ap;
     // Prefer an earlier payoff on ties. Carry diverse positions forward.
     const path=(node.path||0)+value,merit=value-.008*step;
     if(merit>peak+1e-7||Math.abs(merit-peak)<1e-7&&path>bestPath){
      peak=merit;bestPath=path;answer=first
     }
     if((remaining||G.free)&&step+1<depth){
      let score=value+remaining*(final?1.8:1.5);
      if(final&&hard)score+=aiPosition(aiCounts()[id],hard)*.75;
      next.push({g:G,extra,first,score,path,warped:node.warped||a.type==='warp'})
     }
    }
   }
   next.sort((a,b)=>b.score-a.score||b.path-a.path);
   beam=[];const seen=new Set();
   for(const n of next){
    const q=n.g.ps[id],sig=[q.e,q.x,q.dirt,q.money,q.hand.join(','),n.g.ap,n.g.es.map(e=>e.tiles.map(t=>t.owner+':'+t.v).join(',')).join('/')].join('|');
    if(seen.has(sig))continue;
    seen.add(sig);beam.push(n);if(beam.length>=width)break
   }
  }
  G=real;
  if(answer.type!=='end')return answer;
  // No immediate scoring line. Defend a lead if rivals still have a turn.
  if(final&&G.step<2*G.ps.length-1){
   const fort=p.hand.find(c=>key(c)===56);
   if(fort!=null){
    const best=plays(fort).sort((a,b)=>tile(p.e,a.x).v-tile(p.e,b.x).v)[0];
    if(best&&(key(p.goal)!==137||p.dirt+D[fort].dirt<=2)&&(!usesMission(141)||p.dirt+D[fort].dirt<=3))return best
   }
   if(p.hand.length<=6&&has(p,47)==null&&has(p,48)==null)return moves(p).find(a=>a.type==='draw')||answer;
   if(has(p,47)!=null&&p.money<5&&p.dirt<7)return moves(p).find(a=>a.type==='money')||answer
  }
  return !final?(moves(p).find(a=>a.type==='money')||answer):answer
 }finally{G=real}
}


function aiChoice(p,t,hard){
 const options=choices(t),a=aiCounts(),s=a[p.id],late=G.round===lastRound()&&G.step>=G.ps.length;
 const leader=Math.max(...a.filter(q=>q!==s).map(q=>q.base+q.badges));
 const weight=i=>i===p.id?-1:(G.ps.length===2||!hard?1:.52+.48*Math.max(0,1-(leader-a[i].base-a[i].badges)/12));
 const sign=q=>weight(q.id);
 const select=score=>{
  let top=-Infinity,winner=options[0];
  for(const z of options){const n=score(z);if(n>top){winner=z;top=n}}
  return winner
 };
 if(t.kind==='seed')return select(z=>{
  const col=s.col.slice();for(const x of z.xs)col[tile(t.e,x).id%5]++;
  const spread=col.filter(Boolean).length,best=Math.max(...col);
  return spread*((key(p.goal)===134?4:0)+(usesMission(142)?2:0)+.25)+best*(key(p.goal)===139||usesMission(152)?4:1)
 });
 if(t.kind==='change'){
  function removal(e,tiles){
   let value=0,counts=[0,0,0,0];
   for(const r of tiles)if(r.owner>=0){
    value+=weight(r.owner)*(1+.065*Math.min(10,r.v));counts[r.owner]++
   }
   if(e.king>=0&&a[e.king].count[e.id]-counts[e.king]<3){
    value+=weight(e.king)*5;
    for(const q of a)if(q.p.id!==e.king&&q.count[e.id]-counts[q.p.id]>=3)value-=5*weight(q.p.id)
   }
   return value
  }
  function reset(e){
   let val=removal(e,e.tiles);
   const people=peopleAt(e.id);
   for(const q of people)val+=sign(q)*(late? 0.2:1.95);
   return val
  }
  return select(z=>{
   if(z.pass)return 0;
   const k=key(z.card),e=E(z.e);
   if(k===156)return (late? .35:2.1)+(has(p,110)!=null? .85:0)+(s.spread<3&&key(p.goal)===135?1.8:0);
   if(k===150)return mutableFuture(t.from).filter(o=>o.id!==7).reduce((n,o)=>n+reset(o),0);
   if(k===149)return mutableFuture(t.from).reduce((v,o)=>v+o.tiles.reduce((n,r)=>n+(r.owner<0||r.guard.includes(59)?0:r.v<=3?removal(o,[r]):.32*weight(r.owner)),0)/6,0);
   if(k===122)return e.king===p.id?4:s.count[e.id]===2?2:e.king>=0?-3:.4;
   if(k===124){
    const old=pastState(e.id);
    const value=z=>z.tiles.reduce((v,r)=>v-(r.owner<0?0:weight(r.owner)*(1+.05*r.v)),0)-(z.king<0?0:5*weight(z.king));
    return value(old)-value(e)
   }
   if(k===151)return reset(e);
   if(k===126)return 4.5+(key(p.goal)===135||usesMission(140)?1.8:0);
   if(k===128)return removal(e,z.xs.map(x=>e.tiles[x]));
   if(k===146){
    const sorted=e.tiles.slice().sort((u,v)=>v.v-u.v),cut=sorted[1].v;
    const tied=sorted.filter(u=>u.v===cut),ahead=sorted.filter(u=>u.v>cut);
    const pairs=combos(tied,2-ahead.length).filter(xs=>xs.length===2-ahead.length);
    return pairs.reduce((n,xs)=>n+removal(e,ahead.concat(xs)),0)/pairs.length
   }
   if(k===147)return removal(e,e.tiles.filter(r=>r.id%5===2))-peopleAt(e.id).reduce((v,q)=>v+.58*sign(q),0);
   if(k===145)return peopleAt(e.id).reduce((v,q)=>v+sign(q)*(a[q.id].count[e.id]===2?1.7:.6),0);
   if(k===148)return (e.king===p.id?2.3:s.count[e.id]===2?-2:0)+peopleAt(e.id).reduce((v,q)=>v+sign(q)*1.15,0);
   if(k===144){
    const occupied=z.xs.map(x=>e.tiles[x]);
    return removal(e,occupied)+occupied.length+(e.king!==p.id&&s.count[e.id]+occupied.length>=3?DOMAIN:0)
   }
   return k===130? 0.9:0
  })
 }
 if(['pick','search','discard'].includes(t.kind))return select(z=>{
  const k=key(z.card),discard=t.kind==='discard';
  let value=aiCardValue(z.card,p);
  if(discard&&p.hand.filter(c=>key(c)===k).length>1)value*=.57;
  if(!discard&&late&&G.ap){
   if([27,3,0,38,36,39,40].includes(k))value+=4;
   if(p.dirt>=7&&[41,42].includes(k))value+=8
  }
  return discard?-value:value
 });
 return select(z=>{
  if(z.pass)return 0;
  const k=key(z.card);
  if(t.kind==='bid'){
   const u=tile(t.e,t.x),n=t.v-u.v;
   if(k===47){if(n>z.max)return -1;z.n=n;return 10-n*.47}
   if(k===48)return n<=5?(p.dirt>=5?7.4:8.8):-1;
   if(z.max===0)return n<=RULE.guard?8.6-aiCardValue(z.card,p)*.2:-1;
   return k===55&&u.v>=2&&!late?2:-1
  }
  if(t.kind==='lost')return 4;
  if(k===46)return p.dirt<4&&[13,14,16,18,19].includes(t.k)?10:1;
  if(k===45)return t.hits?.length>1?12:6;
  if(k===49)return t.loss>=tile(t.e,t.x).v?5:7;
  return 8
 })
}

// Easy chooses a legal move for the current position. It does not search
// sequences or estimate a rival's score, and commits modest amounts.
function easyAction(p){
 const e=E(p.e),n=list(p,p.e).length,available=moves(p);
 const cards=p.hand.flatMap(c=>key(c)<60?plays(c):[]);
 const invest=available.find(a=>a.type==='bid'&&e.tiles[a.x].owner!==p.id);
 if(invest){
  if(invest.min===1&&p.money>=5)invest.n=2;
  return invest
 }
 const clean=available.find(a=>a.type==='clean');
 if(clean&&p.dirt>=5)return clean;
 const boost=cards.find(a=>[39,40].includes(key(a.card)));
 if(boost)return boost;
 const cash=cards.find(a=>[20,21].includes(key(a.card)))||available.find(a=>a.type==='money');
 if(p.money<3&&cash)return cash;
 const travel=available.filter(a=>a.type==='warp'&&!frozen(E(a.to))&&a.cost<p.money&&list(p,a.to).length<3)
  .sort((a,b)=>distance(p.e,a.to)-distance(p.e,b.to))[0];
 if((n>=4||frozen(e))&&travel)return travel;
 const practice=available.find(a=>a.type==='bid'&&e.tiles[a.x].owner===p.id&&e.tiles[a.x].v<3);
 if(practice&&p.money>=6&&n===3)return practice;
 const jump=cards.find(a=>a.type==='bid'&&e.tiles[a.x].owner!==p.id);
 if(jump)return jump;
 const next=available.filter(a=>a.type==='move'&&a.x!==6&&e.tiles[a.x].owner!==p.id&&!e.tiles[a.x].guard.includes(56));
 const step=next.find(a=>e.tiles[a.x].owner<0)||next.find(a=>e.tiles[a.x].v<p.money);
 if(step&&!frozen(e))return step;
 const strike=cards.find(a=>key(a.card)<=8&&a.xs?.length);
 if(strike)return strike;
 if(travel)return travel;
 if(next.length&&!frozen(e)&&cash)return cash;
 const center=available.find(a=>a.type==='move'&&a.x===6);
 if(center&&n<6&&!frozen(e))return center;
 if(clean)return clean;
 const fortify=available.find(a=>a.type==='bid'&&e.tiles[a.x].v<3);
 if(fortify)return fortify;
 const drawTwo=available.find(a=>a.type==='draw');
 return p.hand.length<7&&drawTwo?drawTwo:cash||{type:'end'}
}
function beginBriefing(){ensureMissions(G);G.briefing=G.ps.filter(p=>!p.ai).map(p=>p.id)}
function bot(){
 const p=actor(),hard=p.level==='hard',t=pending();
 if(t)return aiChoice(p,t,hard);
 if(!G.ap&&!G.free)return {type:'end'};
 if(p.level==='easy')return easyAction(p);
 return aiPlan(p,hard)
}


"use strict";
// Both direct rooms and the optional Node server run the same authoritative rules.
function roomText(value,limit) {
 if(typeof value!=='string')return '';
 const s=value.normalize('NFC').trim();
 return s.length<=limit&&!/[\u0000-\u001f\u007f<>]/u.test(s)?s:'';
}
// 부위마다 있는 옷의 수: 모자, 옷, 바지, 신발. 액세서리는 자리마다 달 수 있는 번호. shop.js의 GOODS, PART, CHARS와 같아야 한다.
const WEARS=[11,10,10,10],ACCS=[[0,1,2,5,7,8,12,13,14],[3,4,9,15,16,17],[6,18,19,20],[10,21,22,23],[11,24,25,26]],CHARN=10;
// 겉모습: [캐릭터, 모자, 옷, 바지, 신발, 손, 등, 어깨, 몸 둘레, 발밑]. -1은 캐릭터의 기본 옷.
function cleanLook(v){
 return Array.isArray(v)&&v.length===10&&v.every((n,i)=>Number.isInteger(n)&&(!i?n>=0&&n<CHARN:n===-1||(i<5?n>=0&&n<WEARS[i-1]:ACCS[i-5].includes(n))))?v.slice():null
}
// 사람이 고른 캐릭터를 자리에 앉히고, AI에게는 남은 캐릭터를 무작위로 준다.
function seatLooks(looks){
 const used=new Set(looks.map(cleanLook).filter(Boolean).map(l=>l[0]));
 G.ps.forEach((p,i)=>{
  let l=p.ai?null:cleanLook(looks[i]);
  if(!l){const free=seq(7).filter(c=>!used.has(c)),c=free[Math.floor(Math.random()*free.length)];used.add(c);l=[c,...Array(9).fill(-1)]}
  p.look=l
 })
}
function ruleKey(a){
 return JSON.stringify(['type','card','pass','e','to','x','xs','q','gate','coord'].map(k=>a[k]??null))
}
function checkedAction(input){
 if(!input||typeof input!=='object')return null;
 const all=pending()?choices():[...moves(),...now().hand.flatMap(plays),{type:'end'}];
 const match=all.find(x=>ruleKey(x)===ruleKey(input));
 if(!match)return null;
 if(match.max!=null){
  if(!Number.isSafeInteger(input.n)||input.n<match.min||input.n>match.max)return null;
  match.n=input.n
 }
 return match
}
function personalState(game,seat){
 ensureMissions(game);
 const g=JSON.parse(JSON.stringify(game));
 for(const p of g.ps)if(p.id!==seat){
  p.hand=p.hand.map(()=>null);
  if(!g.done){p.goal=null;delete p.changed;delete p.influenced}
 }
 // Both successful change bonuses are public. Individual mission
 // state and private hands remain filtered above, even for the winners.
 // Only the current chooser needs the public board from one round earlier.
 delete g.slots;
 let t=g.queue[0];
 if(t?.kind!=='change'||t.who!==seat)delete g.rewind;
 g.queue=t?[t.who===seat?t:{who:t.who,kind:t.kind}]:[];
 g.log=g.log.slice(0,50);
 g.deck=t?.who===seat&&t.kind==='search'?g.deck.sort((a,b)=>a-b):g.deck.map(()=>null);
 g.dis=g.dis.map(()=>null);g.branchBag=[];g.pool=[];g.changes=[];g.used=[];
 return withMissionCodes(g)
}
class TimeRoom{
 constructor(title,pin){
  this.title=title;this.pin=pin;this.players=[];this.game=null;this.version=0;this.closed=false;this.aiTimer=null;this.botSerial=0
 }
 enter(name,id,pin,look){
  name=roomText(name,12);
  if(this.closed)throw Error('종료된 방입니다.');
  if(!name||typeof id!=='string'||!(/^[a-f0-9]{40}$/).test(id))throw Error('닉네임을 확인해 주세요.');
  if(this.pin!==pin)throw Error('입장 암호가 맞지 않습니다.');
  let i=this.players.findIndex(p=>!p.ai&&p.id===id);
  if(i>=0){if(this.players[i].name!==name)throw Error('기존 닉네임으로 재접속하세요.');this.presence(id,true);return i}
  if(this.game)throw Error('진행 중인 방입니다. 처음 사용한 기기로 다시 접속하세요.');
  if(this.players.length>=4)throw Error('정원이 가득 찼습니다.');
  if(this.players.some(p=>p.name===name))throw Error('이미 사용 중인 닉네임입니다.');
  this.players.push({name,id,online:true,ai:false,look:cleanLook(look)});this.version++;return this.players.length-1
 }
 presence(id,on){
  let o=this.players.find(p=>!p.ai&&p.id===id);
  if(o&&o.online!==on){o.online=on;this.version++}
 }
 packet(id){
  const seat=this.players.findIndex(p=>!p.ai&&p.id===id);
  if(seat<0||this.closed)return {closed:true};
  return {edition:EDITION,seat,title:this.title,version:this.version,players:this.players.map(({name,online,ai,level})=>({name,online,ai,level:ai?level:null})),game:this.game?personalState(this.game,seat):null}
 }
 command(id,msg){
  const seat=this.players.findIndex(p=>!p.ai&&p.id===id);
  if(seat<0||this.closed)throw Error('대기실과의 연결이 끊겼습니다.');
  if(msg.kind==='leave'){
   if(seat===0){this.closed=true;this.version++}
   else if(!this.game){this.players.splice(seat,1);this.version++}
   else this.presence(id,false);
   return
  }
  // Readiness is seat-specific and commutative. Simultaneous confirmations
  // may have the same version. They never change the turn or spend AP.
  if(msg.kind==='ready'){
   if(!this.game?.briefing?.includes(seat))throw Error('미션 확인이 이미 끝났습니다.');
   this.game.briefing=this.game.briefing.filter(i=>i!==seat);this.version++;return
  }
  if(msg.version!==this.version)throw Error('상태가 바뀌었습니다. 현재 화면에서 다시 선택하세요.');
  if(msg.kind==='addAI'){
   if(seat!==0||this.game)throw Error('게임 시작 전에 방장만 AI를 추가할 수 있습니다.');
   if(this.players.length>=4)throw Error('정원이 가득 찼습니다.');
   const name=nextBotName(this.players.map(p=>p.name));
   this.players.push({id:'bot-'+(++this.botSerial),name,online:true,ai:true,level:"normal"});
   this.version++;return
  }
  if(msg.kind==='level'){
   if(seat!==0||this.game)throw Error('게임을 시작하기 전에 방장만 AI 난이도를 바꿀 수 있습니다.');
   if(!Number.isInteger(msg.seat)||!this.players[msg.seat]?.ai||!['easy','normal','hard'].includes(msg.level))
    throw Error('AI와 난이도를 다시 선택하세요.');
   this.players[msg.seat].level=msg.level;this.version++;return
  }
  if(msg.kind==='remove'&&!this.game&&seat===0&&Number.isInteger(msg.seat)&&msg.seat>0&&msg.seat<this.players.length){this.players.splice(msg.seat,1);this.version++;return}
  if(this.players.some(p=>!p.ai&&!p.online))throw Error('다른 플레이어가 다시 연결될 때까지 기다려 주세요.');
  const before=G;
  try{
   if(msg.kind==='start'&&seat===0&&!this.game&&this.players.length>=2){
    fresh(this.players.map(p=>p.name),false,this.players.map(p=>p.ai),this.players.map(p=>p.level),true);seatLooks(this.players.map(p=>p.look));beginBriefing()
   }else if(msg.kind==='play'&&this.game&&!this.game.done){
    if(this.game.briefing?.length)throw Error('모든 참가자가 미션을 확인한 뒤 시작합니다.');
    G=JSON.parse(JSON.stringify(this.game));
    if(actor().id!==seat)throw Error('지금은 내 차례가 아닙니다.');
    let a=checkedAction(msg.action);
    if(!a)throw Error('현재 선택할 수 없는 행동입니다.');
    act(a)
   }else throw Error('대기실에서는 방장만 게임을 시작할 수 있습니다.');
   this.game=G;this.version++
  }finally{G=before}
 }
 // Only the authoritative room can advance a computer-controlled seat.
 aiReady(){
  const g=this.game;
  return !this.closed&&!!g&&!g.done&&!g.briefing?.length&&g.ps[g.queue[0]?.who??g.turn].ai&&
   this.players.every(p=>p.ai||p.online)
 }
 advanceAI(){
  if(!this.aiReady())return false;
  const before=G;
  try{
   G=JSON.parse(JSON.stringify(this.game));
   const a=checkedAction(bot());
   if(!a)throw Error('AI가 선택한 행동을 처리할 수 없습니다.');
   act(a);this.game=G;this.version++;return true
  }finally{G=before}
 }
 scheduleAI(notify,active){
  // Polls and broadcasts may overlap. Keep a single timer for each room.
  if(this.aiTimer!==null||!this.aiReady())return;
  this.aiTimer=setTimeout(()=>{
   this.aiTimer=null;
   if(!active()||!this.advanceAI())return;
   notify();
   this.scheduleAI(notify,active)
  },900)
 }
}

export{TimeRoom,roomText,EDITION};
export const MEDIA={"/bgm1.mp3":2376525,"/bgm10.mp3":2233965,"/bgm11.mp3":3033165,"/bgm12.mp3":3601005,"/bgm13.mp3":3572205,"/bgm14.mp3":3025005,"/bgm15.mp3":2649165,"/bgm16.mp3":3329325,"/bgm17.mp3":1635405,"/bgm18.mp3":1186605,"/bgm19.mp3":2799405,"/bgm2.mp3":2475405,"/bgm20.mp3":3861165,"/bgm21.mp3":1067565,"/bgm3.mp3":2751405,"/bgm4.mp3":2353005,"/bgm5.mp3":4033005,"/bgm6.mp3":1513005,"/bgm7.mp3":3938925,"/bgm8.mp3":3399405,"/bgm9.mp3":1445805,"/box_tall.mp4":1529552,"/box_wide.mp4":1921898,"/rules.mp4":22773336,"/title.mp3":4189403};
