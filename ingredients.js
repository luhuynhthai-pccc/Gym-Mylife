/* Kho nguyên liệu có sẵn. Số liệu trên 100 g (hoặc 100 ml), CHỈ ĐỂ THAM KHẢO.
   Nguồn: W = đối chiếu ảnh app Wao (Viện Dinh dưỡng VN / nhãn hãng) · V = bảng thành phần thực phẩm VN ·
   U = USDA FoodData Central · T = trung bình ước tính (sản phẩm đóng gói khác nhau theo hãng: hãy sửa theo nhãn).
   Cột: tên | đơn vị | kcal | đạm | bột | béo | xơ | đường | muối(g) | cholesterol(mg) | tên khẩu phần | g khẩu phần | nguồn */
const CAT_GROUPS = [
  ['meat', 'Thịt, cá, trứng'], ['dairy', 'Sữa & chế phẩm'], ['carb', 'Tinh bột & đậu'], ['veg', 'Rau củ'],
  ['fruit', 'Trái cây'], ['fat', 'Dầu mỡ & hạt'], ['sauce', 'Gia vị & nước chấm'], ['drink', 'Đồ uống & đường'], ['dish', 'Món ăn'], ['supp', 'Bổ sung']
];
const CAT_RAW = {
  meat: `Ức gà có da, sống|g|134|22.9|0|4.7|||||||W
Ức gà không da, sống|g|106|22.5|0|1.9|||||||W
Ức gà có da, luộc|g|186|31.8|0|6.5|||||||W
Ức gà không da, luộc|g|151|32|0|2.7|||||||W
Đùi gà có da, sống|g|211|16.4|0|15.5||||||||U
Đùi gà không da, sống|g|121|19.7|0|4.1||||||||U
Cánh gà, sống|g|203|17.5|0|14.3||||||||U
Thịt heo nạc thăn, sống|g|139|19|0|7|||||||V
Thịt heo ba chỉ, sống|g|260|16.5|0|21.5|||||||V
Thịt heo xay, sống|g|263|17|0|21|||||||U
Giò lụa|g|136|21.5|0|5.5|||||||V
Thịt bò nạc, sống|g|118|21|0|3.8|||||||V
Thăn bò, sống|g|136|21.5|0|5|||||||U
Thịt bò xay (90% nạc), sống|g|176|20|0|10|||||||U
Trứng gà luộc|g|155|12.6|1.1|10.6|0|1.1|0.3|373|Quả (bỏ vỏ)|50|U
Lòng trắng trứng gà|g|52|10.9|0.7|0.2|0|0.7|0.4|0|Lòng trắng 1 quả|33|U
Lòng đỏ trứng gà|g|322|15.9|3.6|26.5|0|0.6|0.1|1085|Lòng đỏ 1 quả|17|U
Trứng vịt, sống|g|185|12.8|1.4|13.8|0|1.4|0.4|884|Quả (bỏ vỏ)|65|U
Trứng cút|g|158|13|0.4|11.1|0|0.4|0.3|844|Quả (bỏ vỏ)|9|U
Cá hồi, sống|g|208|20.4|0|13.4||||55|||U
Cá hồi, chín|g|206|22.1|0|12.4||||63|||U
Cá basa / cá tra phi lê, sống|g|95|16.4|0|2.8||||58|||U
Cá thu, sống|g|205|18.6|0|13.9||||70|||U
Cá ngừ, sống|g|109|24.4|0|0.5||||45|||U
Cá lóc, sống|g|97|18.2|0|2.7|||||||V
Cá diêu hồng / rô phi, sống|g|96|20.1|0|1.7||||50|||U
Tôm, sống|g|85|20.1|0.2|0.5||0|0.2|161|||U
Mực, sống|g|92|15.6|3.1|1.4||||233|||U
Đậu hũ trắng|g|76|8.1|1.9|4.8|0.3|0.6|0|0|Miếng|85|U`,
  dairy: `Sữa tươi không đường|ml|61|3.2|4.8|3.3|0|4.8|0.1|10|Hộp|180|U
Sữa tươi tách béo|ml|34|3.4|5|0.1|0|5|0.1|2|Hộp|180|U
Sữa tươi có đường|ml|75|3|10|3|0|9.5|0.1||Hộp|180|T
Sữa đặc có đường|g|321|7.9|54.4|8.7|0|54.4|0.3|34|Muỗng canh|20|U
Kem tươi (whipping cream)|g|340|2.1|2.8|36.1|0|2.9|0.1|137|Muỗng canh|15|U
Sữa chua có đường|g|98|3.2|15|2.8|0|14|0.1||Hộp|100|T
Sữa chua Hy Lạp không đường|g|59|10.2|3.6|0.4|0|3.2|0.1|5|Hũ|170|U
Phô mai Cheddar|g|403|24.9|1.3|33.1|0|0.5|1.6|105|Lát|28|U
Phô mai Mozzarella|g|280|27.5|3.1|17.1|0|1|1.5|54|Lát|28|U
Sữa đậu nành không đường|ml|33|2.8|1.2|1.6|0.4|0.4|0.1|0|Hộp|200|U
Sữa hạnh nhân không đường|ml|15|0.6|0.6|1.2|0.2|0|0.2|0|Hộp|200|U`,
  carb: `Cơm trắng|g|130|2.7|28.2|0.3|0.4|0.1|0|0|Chén|150|U
Gạo tẻ, sống|g|344|7.9|76.2|1|0.4|||||||V
Gạo lứt, sống|g|370|7.9|77.2|2.9|3.5|0.9||||||U
Cơm gạo lứt|g|123|2.7|25.6|1|1.6|0.2|0|0|Chén|150|U
Bún tươi|g|110|1.7|25.7|0|0.9|||||||V
Bánh phở tươi|g|141|3.2|32|0.2|||||||V
Mì Ý khô|g|371|13|74.7|1.5|3.2|2.7|0|0|||U
Mì Ý luộc|g|158|5.8|30.9|0.9|1.8|0.6|0|0|||U
Yến mạch|g|379|13.2|67.7|6.5|10.1|1.1|0|0|Chén nhỏ|40|U
Khoai lang, sống|g|86|1.6|20.1|0.1|3|4.2|0.1|0|||U
Khoai tây, sống|g|77|2|17.5|0.1|2.2|0.8|0|0|||U
Khoai tây luộc|g|87|1.9|20.1|0.1|1.8|0.9|0|0|Củ vừa|150|U
Khoai môn, sống|g|112|1.5|26.5|0.2|4.1|0.5|0|0|||U
Bắp (ngô) luộc|g|96|3.4|21|1.5|2.4|4.5|0|0|Trái vừa|120|U
Bánh mì trắng|g|266|8.9|49.4|3.3|2.7|5|1.2|0|Ổ nhỏ|80|U
Bánh mì nguyên cám|g|247|13|41|3.4|6.8|6|1.1|0|Lát|30|U
Bột mì|g|364|10.3|76.3|1|2.7|0.3|0|0|||U
Bột bắp (tinh bột bắp)|g|381|0.3|91.3|0.1|0.9|0|0|0|Muỗng canh|8|U
Đậu xanh, sống|g|347|23.9|62.6|1.2|16.3|6.6|0|0|||U
Đậu đen, luộc|g|132|8.9|23.7|0.5|8.7|0.3|0|0|||U
Đậu nành, luộc|g|173|16.6|9.9|9|6|3|0|0|||U
Đậu lăng, luộc|g|116|9|20.1|0.4|7.9|1.8|0|0|||U
Đậu gà, luộc|g|164|8.9|27.4|2.6|7.6|4.8|0|0|||U`,
  veg: `Bông cải xanh, sống|g|34|2.8|6.6|0.4|2.6|1.7|0.1|0|||U
Bông cải xanh luộc|g|35|2.4|7.2|0.4|3.3|1.4|0.1|0|||U
Cà rốt|g|41|0.9|9.6|0.2|2.8|4.7|0.2|0|Củ vừa|60|U
Cà chua|g|18|0.9|3.9|0.2|1.2|2.6|0|0|Quả vừa|120|U
Dưa leo|g|15|0.7|3.6|0.1|0.5|1.7|0|0|Quả vừa|200|U
Cải thìa|g|13|1.5|2.2|0.2|1|1.2|0.1|0|||U
Rau muống|g|19|2.6|3.1|0.2|2.1|||||||V
Cải bó xôi (rau chân vịt)|g|23|2.9|3.6|0.4|2.2|0.4|0.2|0|||U
Xà lách|g|15|1.4|2.9|0.2|1.3|0.8|0|0|||U
Cà tím|g|25|1|5.9|0.2|3|3.5|0|0|||U
Bí đỏ|g|26|1|6.5|0.1|0.5|2.8|0|0|||U
Bí xanh (bí đao)|g|13|0.4|3|0.2|0.5|||||||V
Nấm mỡ|g|22|3.1|3.3|0.3|1|2|0|0|||U
Hành tây|g|40|1.1|9.3|0.1|1.7|4.2|0|0|Củ vừa|110|U
Hành lá|g|32|1.8|7.3|0.2|2.6|2.3|0|0|||U
Tỏi|g|149|6.4|33.1|0.5|2.1|1|0.1|0|Tép|3|U
Gừng|g|80|1.8|17.8|0.8|2|1.7|0|0|||U
Sả|g|99|1.8|25.3|0.5|||||||U
Ớt tươi|g|40|1.9|8.8|0.4|1.5|5.3|0|0|Trái|10|U
Ớt chuông|g|26|1|6|0.3|2.1|4.2|0|0|Trái vừa|150|U
Đậu cô ve|g|31|1.8|7|0.2|2.7|3.3|0|0|||U
Măng tây|g|20|2.2|3.9|0.1|2.1|1.9|0|0|||U
Củ cải trắng|g|18|0.6|4.1|0.1|1.6|2.5|0.1|0|||U
Giá đỗ|g|30|3|5.9|0.2|1.8|4.1|0|0|||U`,
  fruit: `Chuối|g|89|1.1|22.8|0.3|2.6|12.2|0|0|Quả vừa|118|U
Táo|g|52|0.3|13.8|0.2|2.4|10.4|0|0|Quả vừa|180|U
Cam|g|47|0.9|11.8|0.1|2.4|9.4|0|0|Quả vừa|130|U
Xoài chín|g|60|0.8|15|0.4|1.6|13.7|0|0|Quả vừa|200|U
Thanh long|g|50|1.1|11|0.4|3|8|0|0|Quả vừa|300|T
Dưa hấu|g|30|0.6|7.6|0.2|0.4|6.2|0|0|Lát|280|U
Đu đủ|g|43|0.5|10.8|0.3|1.7|7.8|0|0|||U
Nho|g|69|0.7|18.1|0.2|0.9|15.5|0|0|Chùm nhỏ|90|U
Dâu tây|g|32|0.7|7.7|0.3|2|4.9|0|0|Quả|12|U
Bơ|g|160|2|8.5|14.7|6.7|0.7|0|0|Quả vừa|150|U
Thơm (dứa)|g|50|0.5|13.1|0.1|1.4|9.9|0|0|||U
Kiwi|g|61|1.1|14.7|0.5|3|9|0|0|Quả|75|U
Sầu riêng|g|147|1.5|27.1|5.3|3.8|||||||U
Mít|g|95|1.7|23.3|0.6|1.5|19.1|0|0|||U`,
  fat: `Dầu ăn (dầu thực vật)|g|884|0|0|100|0|0|0|0|Muỗng canh|14|U
Dầu ô liu|g|884|0|0|100|0|0|0|0|Muỗng canh|14|U
Dầu dừa|g|862|0|0|100|0|0|0|0|Muỗng canh|14|U
Bơ (butter)|g|717|0.9|0.1|81.1|0|0.1|0.1|215|Muỗng canh|14|U
Mỡ heo|g|902|0|0|100|0|0|0|95|Muỗng canh|13|U
Hạnh nhân|g|579|21.2|21.6|49.9|12.5|4.4|0|0|Nắm nhỏ|28|U
Hạt điều|g|553|18.2|30.2|43.9|3.3|5.9|0|0|Nắm nhỏ|28|U
Đậu phộng rang|g|585|23.7|21.5|49.7|8|4.2|0|0|Nắm nhỏ|28|U
Bơ đậu phộng|g|588|25|20|50|6|9|1.5|0|Muỗng canh|16|U
Hạt chia|g|486|16.5|42.1|30.7|34.4|0|0|0|Muỗng canh|12|U
Óc chó|g|654|15.2|13.7|65.2|6.7|2.6|0|0|Nắm nhỏ|28|U
Mè (vừng)|g|573|17.7|23.4|49.7|11.8|0.3|0|0|Muỗng canh|9|U
Hạt hướng dương|g|584|20.8|20|51.5|8.6|2.6|0|0|Nắm nhỏ|28|U
Nước cốt dừa|g|197|2|2.8|21.3|0|2.8|0|0|Muỗng canh|15|U`,
  sauce: `Tương ớt Cholimex|g|98|0.9|22.8|0.3|||4.5||Muỗng canh|15|W
Tương cà|g|101|1|25.8|0.1|0.3|21.3|2.3|0|Muỗng canh|17|U
Nước mắm|ml|35|5.1|3.6|0.1|0|3.6|16|0|Muỗng canh|15|T
Nước tương (xì dầu)|ml|53|8.1|4.9|0.6|0.8|0.4|13.7|0|Muỗng canh|15|U
Dầu hào|g|51|1.4|11|0.3|0.2|||6.8||Muỗng canh|18|U
Tương đen (hoisin)|g|220|3.3|44.1|3.4|2.8|||4||Muỗng canh|16|U
Sốt mayonnaise|g|680|1|0.6|75|0|0.6|1.6|42|Muỗng canh|14|U
Muối ăn|g|0|0|0|0|0|0|100|0|Muỗng cà phê|6|U
Tiêu đen|g|251|10.4|64|3.3|25.3|0.6|0|0|Muỗng cà phê|2|U
Ớt bột|g|282|13.5|49.7|14.3|34.8|7.2|0.1|0|Muỗng cà phê|3|U
Giấm ăn|ml|18|0|0|0|0|0|0|0|Muỗng canh|15|U`,
  drink: `Nước lọc|ml|0|0|0|0|0|0|0|0|Ly|250|U
Đá viên|g|0|0|0|0|0|0|0|0|Viên|20|U
Cà phê đen pha (không đường)|ml|2|0.2|0|0|0|0|0|0|Ly|200|U
Trà không đường|ml|1|0|0.3|0|0|0|0|0|Ly|250|U
Nước ngọt có ga|ml|42|0|10.6|0|0|10.6|0|0|Lon|330|U
Nước cam vắt|ml|45|0.7|10.4|0.2|0.2|8.4|0|0|Ly|250|U
Nước dừa|ml|19|0.7|3.7|0.2|1.1|2.6|0.1|0|Trái|300|U
Bia|ml|43|0.5|3.6|0|0|0|0|0|Lon|330|U
Đường cát trắng|g|387|0|100|0|0|100|0|0|Muỗng cà phê|4|U
Mật ong|g|304|0.3|82.4|0|0.2|82.1|0|0|Muỗng cà phê|7|U`,
  dish: ``,
  supp: `Whey protein (sửa theo nhãn)|g|400|80|8|5|0|4|0.5|||Muỗng|30|T
Whey isolate (sửa theo nhãn)|g|370|90|2|1|0|1|0.5|||Muỗng|30|T
Creatine monohydrate|g|0|0|0|0|0|0|0|0|Muỗng|5|T`
};
const slugId = s => 'c-' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CAT = [];
for (const [gid] of CAT_GROUPS) {
  for (const line of CAT_RAW[gid].split('\n')) {
    if (!line.trim()) continue;
    const a = line.split('|'), n = x => (x === undefined || x === '' ? undefined : +x);
    const m = {};
    [['fib', 6], ['sug', 7], ['salt', 8], ['chol', 9]].forEach(([k, i]) => { const v = n(a[i]); if (v !== undefined) m[k] = v; });
    CAT.push({ id: slugId(a[0]), name: a[0], unit: a[1], kcal: +a[2], p: +a[3], c: +a[4], f: +a[5], m, sv: a[10] && +a[11] ? { n: a[10], g: +a[11] } : null, type: 'food', cat: gid, src: a[a.length - 1] });
  }
}
/* Món đã đối chiếu với app Wao (nguồn W). Số trong ảnh Wao là theo khẩu phần, ở đây đã quy ra trên 100 g. */
const CAT_W = [
  { name: 'Trứng gà công nghiệp', unit: 'g', kcal: 140, p: 12.4, c: 1.4, f: 9.4, sv: { n: 'Quả (bỏ vỏ)', g: 50 }, cat: 'meat',
    m: { sug: 0.4, chol: 428, salt: 0.4, vA: 201, vB1: 0, vB2: 0.4, vD: 2.4, vPP: 0, ca: 32, fe: 1.6, p: 159, kal: 207, zn: 1.2 } }
,
  { name: 'Củ khoai lang, ruột vàng, luộc', unit: 'g', kcal: 122, p: 0.8, c: 29.2, f: 0.2, sv: null, cat: 'carb',
    m: { fib: 1.3, sug: 5.6, salt: 0.1, vA: 12.7, vB1: 0, vB2: 0, vB5: 0.8, vB6: 0.2, vC: 22.5, vE: 0.2, vK: 1.8, vPP: 0.6, bca: 147, ca: 33.3, cu: 0.2548, fol: 10.8, fe: 1, mgm: 197, mn: 0.4, p: 48, kal: 205.8, se: 7, zn: 0.2 } }
,
  { name: 'Quả ổi ruột trắng (nguyên trái)', unit: 'g', kcal: 68, p: 2.6, c: 14.3, f: 1, sv: null, cat: 'fruit', src: 'U',
    m: { fib: 5.4, sug: 8.9, vA: 31, vB1: 0.1, vB2: 0, vB5: 0.4, vB6: 0.1, vB9: 49, vC: 228, vE: 0.7, vK: 2.6, vPP: 1.1, bca: 374, ca: 18, cu: 0.02, fol: 49, fe: 0.3, lyc: 5204, mgm: 22, mn: 0.2, p: 40, kal: 417, se: 0.6, zn: 2.4 } }
,
  { name: 'Bắp cải trắng', unit: 'g', kcal: 36, p: 1.8, c: 6.92, f: 0.08, sv: { n: 'Bắp nhỏ', g: 500 }, cat: 'veg', src: 'V',
    m: { fib: 1.6, sug: 3.2, salt: 0.08, vA: 5.0, vB1: 0.06, vB2: 0.04, vB5: 0.14, vB6: 0.1, vC: 41.0, vE: 0.16, vH: 1.2, vK: 60.0, vPP: 0.4, bca: 65.0, ca: 48.0, cu: 0.18, fol: 43.0, fe: 1.1, mgm: 13.0, mn: 0.44, p: 31.0, kal: 190.0, se: 2.2, zn: 0.8 } }
,
  { name: 'Bánh gạo vị ngọt dịu One One', unit: 'g', kcal: 480, p: 5, c: 74, f: 18, sv: { n: 'Gói', g: 10 }, cat: 'carb', m: { salt: 1 } }
,
  { name: 'Phở gà', unit: 'g', kcal: 72.973, p: 3.514, c: 10.646, f: 1.832, sv: { n: 'Tô (cái + nước)', g: 666 }, cat: 'dish',
    m: { fib: 0.045, sug: 0.2402, chol: 8.4835, salt: 1.1712, vA: 15.9459, vB1: 0.03, vB12: 0.045, vB2: 0.0601, vB5: 0.0901, vB6: 0.045, vC: 2.3874, vE: 0.03, vH: 0.015, vK: 5.0751, vPP: 0.8859, bca: 49.6547, ca: 10.4655, cu: 0.0104, fol: 1.3814, fe: 0.3303, mgm: 4.2042, mn: 0.03, p: 41.7718, kal: 38.994, se: 1.6517, zn: 0.2102 } }
,
  { name: 'Cơm gà Hội An', unit: 'g', kcal: 194.494, p: 11.226, c: 23.239, f: 6.328, sv: { n: 'Khẩu phần', g: 279.7 }, cat: 'dish',
    m: { fib: 0.3575, sug: 0.4648, chol: 32.1773, salt: 0.1788, vA: 51.6267, vB1: 0.1073, vB12: 0.143, vB2: 0.0715, vB5: 0.6435, vB6: 0.2145, vC: 3.182, vE: 0.143, vH: 0.9296, vK: 0.7151, vPP: 3.9685, bca: 1.2156, ca: 19.4852, cu: 0.097, fol: 7.7941, fe: 1.2156, mgm: 19.8784, mn: 0.3218, p: 123.8112, kal: 189.882, se: 15.5881, zn: 1.2156 } }
,
  { name: 'Sữa chua vị tự nhiên TH True Yogurt', unit: 'g', kcal: 63, p: 3.3, c: 4.4, f: 3.6, sv: { n: 'Hộp', g: 100 }, cat: 'dairy', src: 'N', m: { sug: 4.3, salt: 0.1, ca: 105 } }
,
  { name: 'Sữa chua có đường Nuti milk (NutiMilk)', unit: 'g', kcal: 95, p: 3.5, c: 13.5, f: 3, sv: { n: 'Hộp', g: 100 }, cat: 'dairy',
    m: { sug: 13.2, salt: 0.1, vA: 7.5, vB1: 0.2, vB5: 1, vB6: 0.2, vD: 1.8, vPP: 2.8, ca: 112 } }
,
  { name: 'Nước tăng lực hương dâu Sting (Sting)', unit: 'ml', kcal: 78.125, p: 0, c: 19.5312, f: 0, sv: { n: 'Lon', g: 320 }, cat: 'drink', src: 'N',
    m: { sug: 19.5312, salt: 0.0625, vB12: 0.1562, vB6: 0.3125, vPP: 2.2188 } }
,
  { name: 'Cà phê sữa đá', unit: 'g', kcal: 25.6, p: 0.64, c: 4.26, f: 0.68, sv: { n: 'Ly', g: 500 }, cat: 'drink',
    m: { sug: 4.26, vA: 4.72, vB1: 0, vB2: 0.04, vB5: 0.04, vB9: 0.2, vK: 0, vPP: 0.04, bca: 3.8, ca: 23.52, cu: 0.0002, fol: 0.2, fe: 0.04, mgm: 2.28, p: 16.94, kal: 4.9 } }
,
  { name: 'Trứng gà công nghiệp, ốp la', unit: 'g', kcal: 178, p: 12.8, c: 1.4, f: 13.4, sv: { n: 'Quả', g: 50 }, cat: 'meat',
    m: { sug: 0.4, chol: 445.6, salt: 0.4, vA: 209.2, vB1: 0, vB2: 0.4, vD: 2.6, vPP: 0, ca: 33.2, fe: 1.8, p: 165.6, kal: 215.6, zn: 1.4 } }
,
  { name: 'Cơm gà nướng + ốp la', unit: 'g', kcal: 188.1579, p: 8.8929, c: 25.9502, f: 5.2503, sv: { n: 'Phần', g: 398.07 }, cat: 'dish',
    m: { fib: 0.201, sug: 0.0502, chol: 79.0816, salt: 0.6029, vA: 29.8942, vB1: 0.0754, vB12: 0.1256, vB2: 0.1256, vB5: 0.5275, vB6: 0.1507, vC: 0.0754, vD: 0.3517, vE: 0.1005, vH: 0.9797, vK: 1.0802, vPP: 1.7585, bca: 0.5778, ca: 17.7607, cu: 0.0929, fol: 3.8184, fe: 0.8792, mgm: 9.5712, mn: 0.3015, p: 97.8722, kal: 164.8203, se: 16.0273, zn: 1.1305 } }
,
  { name: 'Cơm đùi gà góc tư nướng + ốp la (ước tính)', unit: 'g', kcal: 187.5361, p: 11.1567, c: 22.0693, f: 5.8096, sv: { n: 'Phần', g: 468.07 }, cat: 'dish', src: 'T',
    m: { fib: 0.1709, sug: 0.0427, chol: 67.2549, salt: 0.5127, vA: 25.4235, vB1: 0.0641, vB12: 0.1068, vB2: 0.1068, vB5: 0.4487, vB6: 0.1282, vC: 0.0641, vD: 0.2991, vE: 0.0855, vH: 0.8332, vK: 0.9187, vPP: 1.4955, bca: 0.4914, ca: 15.1046, cu: 0.079, fol: 3.2474, fe: 0.7478, mgm: 8.1398, mn: 0.2564, p: 83.2354, kal: 140.1713, se: 13.6304, zn: 0.9614 } }
,
  { name: 'Thịt ức gà xào sả ớt', unit: 'g', kcal: 177.2666, p: 25.8457, c: 4.8714, f: 6.2246, sv: { n: '150 g ức gà sống', g: 131 }, cat: 'dish',
    m: { fib: 0.2706, sug: 1.3532, chol: 79.0257, salt: 2.571, vA: 0.2706, vB1: 0.0, vB12: 0.0, vB2: 0.0, vB5: 0.0, vB6: 0.0, vC: 0.8119, vE: 0.0, vK: 0.0, vPP: 0.1353, bca: 0.406, ca: 11.3667, cu: 0.0659, fol: 6.2246, fe: 0.6766, mgm: 38.7009, mn: 0.406, p: 242.8958, kal: 409.0663, se: 3.5183, zn: 0.8119 } }
,
  { name: 'Bánh mì Sandwich lát', unit: 'g', kcal: 286.6667, p: 10.0, c: 51.6667, f: 5.0, sv: { n: 'Lát', g: 30 }, cat: 'carb',
    m: { fib: 6.6667, salt: 0.6667, vB1: 0.0, vB2: 0.0, vPP: 0.6667, ca: 36.0, cu: 0.11, fe: 1.0, mgm: 20.0, p: 70.0, kal: 158.0, zn: 0.6667 } }
,
  { name: 'Quả chuối già', unit: 'g', kcal: 100, p: 1.4667, c: 22.9333, f: 0.2667, sv: { n: 'Quả (bỏ vỏ)', g: 75 }, cat: 'fruit',
    m: { fib: 1.7333, sug: 19.7333, salt: 0, vA: 4, vB1: 0, vB2: 0, vC: 6, vPP: 0.6667, bca: 45.0667, ca: 8, cu: 0.14, fe: 0.5333, mgm: 41.0667, mn: 0.1333, p: 28, kal: 329.0667, se: 0.9333, zn: 0.4 } }
,
  { name: 'Sữa tươi tiệt trùng ít đường Dalatmilk (DaLat milk)', unit: 'ml', kcal: 72.7778, p: 3.0, c: 7.1111, f: 3.6111, sv: { n: 'Hộp', g: 180 }, cat: 'dairy',
    m: { sug: 7.1111, ca: 0.1111 } }
,
  { name: 'PhinDi Hạnh Nhân (Highlands, ước tính, ly M)', unit: 'g', kcal: 93.5, p: 1.8, c: 18, f: 1.65, sv: { n: 'Ly M (không tính đá)', g: 200 }, cat: 'drink', src: 'T',
    ings: ['Cà phê phin (~30 ml)', 'Sữa tươi (~100 ml)', 'Syrup hạnh nhân (~15 ml)', 'Syrup đường (~15 ml)', 'Thạch cà phê (~30 g)', 'Đá'],
    m: { sug: 17.9, chol: 5, salt: 0.055, vA: 23, vB1: 0.02, vB12: 0.225, vB2: 0.1, vPP: 0.2, ca: 57, fe: 0.025, mgm: 6.5, p: 43, kal: 91, se: 1.5, zn: 0.185 } }
,
  { name: 'Phở thập cẩm (ước tính, tô 45k)', unit: 'g', kcal: 73.6, p: 5.1, c: 8.6, f: 2.0, sv: { n: 'Tô (bánh phở nhiều, gà xé, nạm, sụn, tái, bò viên)', g: 815 }, cat: 'dish', src: 'T',
    m: { fib: 0.25, salt: 0.55 } }
,
  { name: 'Nước ép ổi (ước tính, ly L)', unit: 'ml', kcal: 55, p: 0.4, c: 13, f: 0.1, sv: { n: 'Ly L (~500 ml)', g: 500 }, cat: 'drink', src: 'T',
    m: { fib: 0.6, sug: 11, vA: 8, vB5: 0.1, vB9: 12, vC: 57, vE: 0.2, vK: 0.7, vPP: 0.3, bca: 94, ca: 5, cu: 0.01, fol: 12, fe: 0.1, lyc: 1300, mgm: 5, mn: 0.05, p: 10, kal: 104, se: 0.15, zn: 0.2 } },
  { name: 'Sinh tố bơ, có đường, có sữa đặc', unit: 'g', kcal: 84, p: 0.675, c: 12.575, f: 3.55, sv: { n: 'Ly', g: 400 }, cat: 'drink',
    m: { fib: 1.825, sug: 10.375, salt: 0, vA: 3.95, vB1: 0.025, vB2: 0.05, vC: 5.525, vPP: 0.55, bca: 20.9, ca: 15.9, cu: 0.000525, fe: 0.35, mgm: 0.95, p: 19.425, kal: 0.15, se: 0.05 } },
  { name: 'Bún cá Châu Đốc (thêm cá, chả cá bột)', unit: 'g', kcal: 64.3945, p: 4.4827, c: 8.3535, f: 1.4587, sv: { n: 'Tô (thêm ~50 g cá, ~40 g chả cá bột)', g: 702.7 }, cat: 'dish', src: 'T',
    ings: ['Nước lọc', 'Giá đậu xanh', 'Nước mắm cá', 'Hạt nêm', 'Mắm ruốc', 'Bún tươi', 'Cá lóc', 'Thêm cá (~50 g)', 'Chả cá bột (~40 g)'],
    m: { fib: 0.3415, chol: 17.3331, salt: 0.3095, vA: 0.8823, vB1: 0.0188, vB12: 0.1637, vB2: 0.0242, vB9: 1.1812, vC: 3.3727, vK: 0.0996, vPP: 0.8112, bca: 0.1281, ca: 27.437, cu: 0.0164, fol: 1.1812, fe: 0.2803, mgm: 7.3289, mn: 0.0854, p: 55.9698, kal: 55.8844, se: 3.6716, zn: 0.1067 } },
  { name: 'Trà ổi hồng', unit: 'g', kcal: 29.0, p: 0.12, c: 7.24, f: 0, sv: { n: 'Ly 500 ml (không topping)', g: 500 }, cat: 'drink',
    m: { fib: 0.12, sug: 7.12, salt: 0, vC: 8.42, cu: 0.00118, mgm: 0.32, mn: 0.06, kal: 12.92 } },
  { name: 'Coldbrew chanh vàng', unit: 'ml', kcal: 55.0, p: 0.3333, c: 13.2778, f: 0, sv: { n: 'Ly size M (180 ml, chưa tính đá)', g: 180 }, cat: 'drink',
    m: { sug: 12.3889 } }

];
for (const w of CAT_W) CAT.unshift({ id: slugId(w.name), type: 'food', src: 'W', ...w });
/* Ảnh món (cắt từ app Wao, lưu trong thư mục img/) — gắn theo tên món */
const CAT_IMG = {
  'Củ khoai lang, ruột vàng, luộc': 'khoai', 'Quả ổi ruột trắng (nguyên trái)': 'oi', 'Bắp cải trắng': 'bapcai',
  'Phở gà': 'pho', 'Phở thập cẩm (ước tính, tô 45k)': 'pho', 'Nước ép ổi (ước tính, ly L)': 'ep-oi', 'Bánh gạo vị ngọt dịu One One': 'banh-gao-one-one', 'Sữa chua có đường Nuti milk (NutiMilk)': 'nutimilk', 'Cơm gà Hội An': 'com', 'Sữa chua vị tự nhiên TH True Yogurt': 'th',
  'Nước tăng lực hương dâu Sting (Sting)': 'sting', 'Cà phê sữa đá': 'ca-phe-sua-da', 'PhinDi Hạnh Nhân (Highlands, ước tính, ly M)': 'phindi-hanh-nhan', 'Thịt ức gà xào sả ớt': 'uc-ga-xao-sa-ot', 'Bánh mì Sandwich lát': 'banh-mi-lat', 'Sinh tố bơ, có đường, có sữa đặc': 'sinh-to-bo', 'Trà ổi hồng': 'tra-oi-hong', 'Coldbrew chanh vàng': 'coldbrew-chanh-vang', 'Quả chuối già': 'chuoi', 'Sữa tươi tiệt trùng ít đường Dalatmilk (DaLat milk)': 'dalatmilk', 'Trứng gà công nghiệp, ốp la': 'trung-op-la', 'Cơm gà nướng + ốp la': 'com-ga-nuong-op-la', 'Cơm đùi gà góc tư nướng + ốp la (ước tính)': 'com-ga-nuong-op-la'
};
for (const x of CAT) if (CAT_IMG[x.name]) x.img = 'img/' + CAT_IMG[x.name] + '.jpg';
const CATMAP = Object.fromEntries(CAT.map(x => [x.id, x]));
const CAT_SRC = { W: 'Viện Dinh dưỡng VN / nhãn hãng (theo app Wao)', V: 'Bảng thành phần thực phẩm Việt Nam', U: 'USDA FoodData Central', N: 'Nhà sản xuất (theo app Wao)', T: 'Ước tính trung bình, hãy sửa theo nhãn' };
