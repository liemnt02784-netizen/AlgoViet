# Chay web AlgoViet o may: python chay-web.py  ->  mo http://localhost:8765
# Giong "python -m http.server" nhung bao trinh duyet KHONG luu cache,
# de sua file CSS/JS xong chi can F5 la thay ngay, khong bi dung ban cu.
import functools
import http.server
import os

THU_MUC = os.path.dirname(os.path.abspath(__file__))
CONG = 8765


class KhongCache(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"   # dung lai ket noi cu, khong mo moi cho tung file
    timeout = 30                    # ket noi bo khong qua 30 giay thi dong

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


# Mot trang hoc tai hon 40 file cung luc. Mac dinh Python chi cho 5 ket noi xep hang,
# qua so do la bi tu choi (mat nut AI, mat hinh) nen phai tang len.
class MayChu(http.server.ThreadingHTTPServer):
    request_queue_size = 256


if __name__ == "__main__":
    xu_ly = functools.partial(KhongCache, directory=THU_MUC)
    print("AlgoViet dang chay tai http://localhost:%d" % CONG)
    MayChu(("", CONG), xu_ly).serve_forever()
