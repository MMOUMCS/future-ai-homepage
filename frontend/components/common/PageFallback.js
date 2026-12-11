// 본문을 기다리는 동안 자리만 잡아 두는 빈 칸. 높이가 없으면 푸터가 화면 위로 올라왔다가 내려간다.
export default function PageFallback() {
  return <div className="pg" style={{ minHeight: "100vh" }} />;
}
