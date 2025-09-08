import p5 from "p5";
import Kenat from 'kenat'
const months = ["ታህሳስ-ሐምሌ", "መጋቢት", "ህዳር-ሰኔ", "የካቲት-ጳግሜ", "ጥቅምት-ግንቦት", "ጥር-ነሐሴ", "መስከረም-ሚያዝያ"]
const weeks = ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ", "እሁድ"]
const allMeris = ["ነ", "ሠ", "ጉ", "ን", "ት", "ሥ", "ገ"]
const meriSeries = ["ን", "ጉ", "ነ", "ገ", "ሥ", "ት", "ጉ", "ሠ", "ነ", "ገ", "ት", "ን", "ጉ", "ሠ", "ገ", "ሥ", "ት", "ን", "ሠ",
  "ነ", "ገ", "ሥ", "ን", "ጉ", "ሠ", "ነ", "ሥ", "ት"]
const n = 28
const today = new Kenat().getEthiopian()

function sketch(p: p5) {
  let diameter = 340;
  let outerDiameter = diameter * 1.07
  let smallDiameter = diameter / 2
  let meriKal: string | null = null, startAngle = 0, centerX: number, centerY: number
  const spacing = p.TWO_PI / n
  const maxStartPos = p.TWO_PI
  const minStartPos = 0
  console.log({ today })
  console.log({ spacing })
  p.setup = () => {
    p.createCanvas(p.windowWidth - 30, p.windowHeight - 10);
    let inp = p.createInput("መሪ").parent("#inp").id("#meri")
    inp.position(80, 80)
    inp.size(100)
    inp.value(today.year)
    inp.input(myInputEvent)
    calculateMonthPlacing(today.month)
    meriKal = calculateMeri(today.year)
    centerX = p.width / 2;
    centerY = p.height / 2;
    diameter = Math.min(p.width, p.height) / 2
    outerDiameter = diameter * 1.07
    smallDiameter = diameter / 2
  }
  p.draw = () => {
    p.clear()
    p.translate(centerX, centerY)
    p.fill(0)
    p.textSize(18)

    // -------------------
    // showing the months
    // -------------------
    for (let i = 0; i < months.length; i++) {
      const month = months[i]
      const angle = - p.HALF_PI - (i * spacing) + startAngle
      const monthArcDia = diameter * 2
      p.noFill()
      p.arc(0, 0, monthArcDia, monthArcDia, angle, angle + spacing, p.PIE)

      const textRad = 1.8 * diameter / 2
      const x = textRad * p.cos(angle + spacing / 2)
      const y = textRad * p.sin(angle + spacing / 2)
      p.push()
      p.translate(x, y)
      p.rotate(p.PI + angle + spacing / 2)
      p.fill(0)
      p.noStroke()
      p.text(month, 0, 0)
      p.pop()
    }
    // -------------------
    // showing the days
    // -------------------
    for (let i = 1; i <= 7; i++) {
      const angle = -((i + 1) * spacing) + (12 * spacing) + startAngle
      const dayArcDia = diameter * 2
      p.noFill()
      p.stroke("red")
      p.arc(0, 0, dayArcDia, dayArcDia, angle, angle + spacing, p.PIE)
      for (let j = 0; j < 5; j++) {
        const verticalSpacing = (dayArcDia - outerDiameter) / 5
        const dayDiameter = outerDiameter + (verticalSpacing * (j + 1))
        p.arc(0, 0, dayDiameter, dayDiameter, angle, angle + spacing, p.OPEN)
        const number = i + j * 7
        const dayRad = dayDiameter / 2
        const x = dayRad * p.cos(angle + spacing / 2)
        const y = dayRad * p.sin(angle + spacing / 2)
        if (number <= 30) {
          p.push()
          p.translate(x, y)
          p.rotate(angle - p.PI / 2 + spacing / 2)
          p.text(number, 0, 0)
          p.pop()
        }
      }
    }


    p.stroke("teal")
    p.fill("white")
    p.ellipse(0, 0, diameter) // main cicle
    p.noFill()
    p.ellipse(0, 0, diameter * 1.05) // others
    p.ellipse(0, 0, diameter * 1.07)

    p.stroke("blue")
    p.ellipse(0, 0, diameter / 2)

    // -------------------
    // showing the meri kals ("ነ", "ሠ", "ጉ", "ን", "ት", "ሥ", "ገ")
    // -------------------
    for (let i = 0; i < allMeris.length; i++) {
      const angle = (i * spacing) - p.HALF_PI
      const smallRad = smallDiameter / 2
      p.stroke("red")
      p.strokeWeight(2)
      p.noFill()
      if (meriKal && allMeris[i] == meriKal)
        p.fill(255, 0, 0, 200)
      p.arc(0, 0, smallDiameter, smallDiameter, angle, angle + spacing, p.PIE)

      p.push()

      p.rotate(angle + spacing)
      p.translate(smallRad * 0.75, 0, 0) // 75 percent of the arc
      p.fill("black")
      p.textSize(20)
      p.strokeWeight(1)
      p.text(allMeris[i], i / 6, 0)

      p.pop()
    }

    // -------------------
    // showing the weeks
    // -------------------
    for (let i = 0; i < n; i++) {
      const angle = (i * spacing) - p.HALF_PI
      const rad = diameter / 2
      const smallRad = smallDiameter / 2
      let midRad, xMid, yMid
      if (i > 14) { // negetive side of x
        midRad = smallRad + (rad - smallRad) * 0.8
        xMid = midRad * p.cos(angle - spacing / 2)
        yMid = midRad * p.sin(angle - spacing / 2)

      } else { // postive side
        midRad = smallRad + (rad - smallRad) * 0.5
        xMid = midRad * p.cos(angle)
        yMid = midRad * p.sin(angle)
      }
      p.stroke("blue")
      ringSlice(p, smallDiameter / 2, diameter / 2, angle, angle + spacing);
      p.push()
      p.translate(xMid, yMid)
      p.noFill()
      if (xMid < 0)
        p.rotate(p.PI + angle)
      else
        p.rotate(angle)
      p.text(weeks[i % 7], 0, 0)
      p.pop()

    }

    p.stroke(0)
    p.textSize(100)
    p.fill(0)
    if (meriKal)
      p.text(meriKal, p.width / 4, 0)
    else
      p.text("", p.width / 4, 0)

    if (p.keyIsDown(p.LEFT_ARROW)) startAngle -= spacing;  // TODO:tweak speed
    if (p.keyIsDown(p.RIGHT_ARROW)) startAngle += spacing;
  }
  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth - 30, p.windowHeight - 10);
    diameter = Math.min(p.width, p.height) / 2
    outerDiameter = diameter * 1.07
    smallDiameter = diameter / 2
  }
  function myInputEvent(event: any) {
    const value = event.target.value
    console.log({ value })
    if (parseInt(value)) {
      let num = parseInt(value)
      meriKal = calculateMeri(num)
    }
  }
}

new p5(sketch)
function calculateMeri(num: number) {
  let newNum = 1922
  let val
  if (num >= newNum) {
    val = (num - newNum) % 28
  }
  else {
    val = 28 - (newNum - num) % 28
  }
  return meriSeries[val]
}
function calculateMonthPlacing(month: number) {

  const index = (month - 1) * 2 % 7
  const monthName = months[months.length - 1 - index]

  console.log({ monthName })
  // return startAngle
}

// utils
function ringSlice(p: p5, innerR: number, outerR: number, start: number, stop: number) {
  p.beginShape();
  // outer arc
  for (let a = start; a <= stop; a += 0.01) {
    p.vertex(outerR * p.cos(a), outerR * p.sin(a));
  }
  // inner arc (reversed)
  for (let a = stop; a >= start; a -= 0.01) {
    p.vertex(innerR * p.cos(a), innerR * p.sin(a));
  }
  p.endShape(p.CLOSE);
}
