import p5 from "p5";
import Kenat from 'kenat'
import { YearOrDateInput } from "./dataFormater";
import { format, getDate, getDay, getMonth, getYear } from "date-fns";
const months = ["ታህሳስ-ሐምሌ", "መጋቢት", "ህዳር-ሰኔ", "የካቲት-ጳግሜ", "ጥቅምት-ግንቦት", "ጥር-ነሐሴ", "መስከረም-ሚያዝያ"]
const weeks = ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ", "እሁድ"].reverse()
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
  let selectedDate: null | YearOrDateInput
  const spacing = p.TWO_PI / n

  // start input 
  const input = document.getElementById("dateInput") as HTMLInputElement;
  const feedback = document.getElementById("feedback") as HTMLDivElement;
  input.value = `${today.day}/${today.month}/${today.year}`
  selectedDate = new YearOrDateInput(input, feedback);
  p.setup = () => {
    p.createCanvas(p.windowWidth - 30, p.windowHeight - 10);
    input.addEventListener("blur", myInputEvent);
    input.addEventListener("keydown", handleEnter);
    startAngle = calculateStartAngle(today.month, today.year, spacing)

    meriKal = calculateMeri(today.year)
    centerX = p.width / 2;
    centerY = p.height / 2;
    diameter = Math.min(p.width, p.height) / 2
    outerDiameter = diameter * 1.07
    smallDiameter = diameter / 2
    if (isMobile()) {
      addNavigationButtons();
    }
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
      const angle = - p.HALF_PI - (i * spacing)
      const monthArcDia = diameter * 2
      p.noFill()

      const merikalindex = allMeris.findIndex(meri => meri == meriKal)
      const monthIndex = (-startAngle / spacing) - 5 - merikalindex
      if (i == monthIndex)
        p.fill("red")
      p.arc(0, 0, monthArcDia, monthArcDia, angle, angle + spacing, p.PIE)

      const textRad = 1.9 * diameter / 2
      const x = textRad * p.cos(angle + spacing / 2)
      const y = textRad * p.sin(angle + spacing / 2)
      const minWindow = p.min(p.width, p.height)
      p.push()
      p.translate(x, y)
      p.rotate(p.PI + angle + spacing / 2)
      p.fill(0)
      p.noStroke()
      p.textSize(minWindow * 0.03)
      p.text(month, 0, 0)
      p.pop()
    }
    // -------------------
    // showing the days
    // -------------------
    for (let i = 1; i <= 7; i++) {
      const angle = -((i + 1) * spacing) + (12 * spacing)
      const dayArcDia = diameter * 2
      const minWindow = p.min(p.width, p.height)
      p.noFill()
      p.stroke("black")
      p.arc(0, 0, dayArcDia, dayArcDia, angle, angle + spacing, p.PIE)
      for (let j = 0; j < 5; j++) {
        const verticalSpacing = (dayArcDia - outerDiameter) / 5
        const dayDiameter = outerDiameter + (verticalSpacing * (j + 1))
        p.arc(0, 0, dayDiameter, dayDiameter, angle, angle + spacing, p.OPEN)
        const number = i + j * 7
        const dayRad = dayDiameter / 2 - 10
        const x = dayRad * p.cos(angle + spacing / 2 + 0.05)
        const y = dayRad * p.sin(angle + spacing / 2 + 0.05)
        if (number <= 30) {
          p.push()
          p.translate(x, y)
          p.rotate(angle - p.PI / 2 + spacing / 2)
          p.fill("black")
          p.stroke("red")
          p.textSize(minWindow * 0.03)
          const date = selectedDate?.value?.iso
          if (date && getDay(date) && number == getDate(date)) {
            p.textSize(minWindow * 0.04)
            p.stroke("white")
          }
          const selectedDateVal = selectedDate.value?.iso
          if (selectedDateVal) {
            const year = getYear(selectedDateVal)
            const month = getMonth(selectedDateVal) + 1
            // console.log(year, month, today.year, today.month)
            // if (today.day == number && today.year == year && today.month == month) {
            //   p.fill("black")
            //   p.textSize(minWindow * 0.04)
            //   p.stroke("white")
            // }
          }
          const geezNum = convertToGeez(number)
          p.text(geezNum, 0, 0)
          p.pop()
        }
      }
    }


    p.stroke("black")
    p.fill("#d7c6b0 ")
    p.ellipse(0, 0, diameter) // main cicle
    p.noFill()
    p.ellipse(0, 0, diameter * 1.05) // others
    p.ellipse(0, 0, diameter * 1.07)

    p.ellipse(0, 0, diameter / 2)

    // -------------------
    // showing the meri kals ("ነ", "ሠ", "ጉ", "ን", "ት", "ሥ", "ገ")
    // -------------------
    for (let i = 0; i < allMeris.length; i++) {
      const angle = (i * spacing) + startAngle - 2 * spacing
      const smallRad = smallDiameter / 2
      const minWindow = p.min(p.width, p.height)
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
      p.textSize(minWindow * 0.03)
      p.strokeWeight(1)
      p.text(allMeris[i], i / 6, 0)

      p.pop()
    }

    // -------------------
    // showing the weeks
    // -------------------
    for (let i = 0; i < n; i++) {
      const angle = (i * spacing) - p.HALF_PI + startAngle
      const rad = diameter / 2
      const smallRad = smallDiameter / 2
      const minWindow = p.min(p.width, p.height)
      let midRad, xMid, yMid
      // if (i > 14) { // negetive side of x
      midRad = smallRad + (rad - smallRad) * 0.8
      xMid = midRad * p.cos(angle - spacing / 2)
      yMid = midRad * p.sin(angle - spacing / 2)

      // } else { // postive side
      //   midRad = smallRad + (rad - smallRad) * 0.2
      //   xMid = midRad * p.cos(angle)
      //   yMid = midRad * p.sin(angle)
      // }
      p.stroke("black")
      p.noFill()
      ringSlice(p, smallDiameter / 2, diameter / 2, angle, angle + spacing);
      p.push()
      p.translate(xMid, yMid)
      p.noFill()
      // if (xMid < 0)
      p.rotate(p.PI + angle)
      // else
      //   p.rotate(angle)
      p.stroke("red")
      p.fill("black")
      p.textSize(minWindow * 0.03)
      p.text(weeks[i % 7], 0, 0)
      p.pop()

    }

    const minWindow = p.min(p.width, p.height)
    p.stroke(0)
    p.textSize(minWindow * 0.06)
    p.fill(0)
    if (meriKal)
      p.text(meriKal, p.width * 0.9 - p.width / 2, 0) // make it center and adjuest by percent
  }
  p.keyPressed = () => {
    const ratio = startAngle / spacing
    if (p.keyCode === 37 && ratio > -17) {
      startAngle -= spacing; // move one arc step left
    } else if (p.keyCode === 39 && ratio < -5) {
      startAngle += spacing; // move one arc step right
    }
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth - 30, p.windowHeight - 10);
    diameter = Math.min(p.width, p.height) / 2
    outerDiameter = diameter * 1.07
    smallDiameter = diameter / 2
    centerX = p.width / 2;
    centerY = p.height / 2;
  }
  function handleEnter(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault(); // prevent form submission (if inside form)
      console.log("Enter pressed:", (event.target as HTMLInputElement).value);
      myInputEvent(event)
    }
  }
  function myInputEvent(event: any) {
    if (selectedDate) {
      const value = selectedDate.value
      if (!value) return
      const date = value?.iso
      if (!date) return
      if (value.type == "year") {
        const num = parseInt(date)
        if (num) {
          meriKal = calculateMeri(num)
        }
      } else {
        const year = getYear(date)
        const month = getMonth(date) + 1
        console.log(month)
        if (year) {
          meriKal = calculateMeri(year)
          console.log("meriKal", meriKal, year)
          startAngle = calculateStartAngle(month, year, spacing)
        }
      }
    }
  }
  function addNavigationButtons() {
    const leftBtn = document.createElement("button");
    leftBtn.innerText = "←";
    leftBtn.style.position = "absolute";
    leftBtn.style.bottom = "20px";
    leftBtn.style.left = "20px";
    leftBtn.style.fontSize = "24px";
    leftBtn.style.padding = "10px 10px";
    leftBtn.style.borderRadius = "8px";
    leftBtn.style.background = "#d7c6b0";

    const rightBtn = document.createElement("button");
    rightBtn.innerText = "→";
    rightBtn.style.position = "absolute";
    rightBtn.style.bottom = "20px";
    rightBtn.style.right = "20px";
    rightBtn.style.fontSize = "24px";
    rightBtn.style.padding = "10px 10px";
    rightBtn.style.borderRadius = "8px";
    rightBtn.style.background = "#eee";
    rightBtn.style.background = "#d7c6b0";

    leftBtn.onclick = () => {
      const ratio = startAngle / spacing
      if (ratio > -17)
        startAngle -= spacing
    };
    rightBtn.onclick = () => {
      const ratio = startAngle / spacing
      if (ratio < -5)
        startAngle += spacing
    };

    document.body.appendChild(leftBtn);
    document.body.appendChild(rightBtn);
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
function calculateStartAngle(month: number, year: number, spacing: number) {

  const meriKal = calculateMeri(year)
  const meriKalIndex = allMeris.findIndex(meri => meri == meriKal)
  const index = months.length - 1 - (month - 1) * 2 % 7 + meriKalIndex + 5
  const monthName = months[months.length - 1 - (month - 1) * 2 % 7]
  const startAngle = spacing * (-index)
  console.log({ monthName, index, meriKal, meriKalIndex, startAngle, v: startAngle / spacing })
  return startAngle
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

function convertToGeez(number: number): string {
  const geezSymbols = ["፩", "፪", "፫", "፬", "፭", "፮", "፯", "፰", "፱"];
  const geezSymbolsTens = ["፲", "፳", "፴", "፵", "፶", "፷", "፸", "፹", "፺"];
  const geezSymbolsHundreds = [
    "፻",
    "፲፻",
    "፳፻",
    "፴፻",
    "፵፻",
    "፶፻",
    "፷፻",
    "፸፻",
    "፹፻",
    "፺፻",
  ];

  if (number <= 10) {
    if (number === 10) {
      return geezSymbolsTens[0];
    }
    return geezSymbols[number - 1];
  } else if (number <= 100) {
    const tens = Math.floor(number / 10);
    const remaining = number % 10;
    if (number === 100) {
      return geezSymbolsHundreds[0];
    } else if (remaining === 0) {
      return `${geezSymbolsTens[tens - 1]}`;
    } else {
      return `${geezSymbolsTens[tens - 1]}${geezSymbols[remaining - 1]}`;
    }
  } else if (number <= 1000) {
    const hundreds = Math.floor(number / 100);
    const remaining = number % 100;
    if (number === 1000) {
      return `${geezSymbolsTens[0]}${geezSymbolsHundreds[0]}`;
    } else if (remaining === 0) {
      return `${geezSymbols[hundreds - 1]}፻`;
    } else {
      return `${hundreds === 1 ? "" : geezSymbols[hundreds - 1]
        }፻${convertToGeez(remaining)}`;
    }
  } else if (number <= 10000) {
    const thousands = Math.floor(number / 100);
    const remaining = number % 100;
    if (number === 10000) {
      return `${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}`;
    } else if (remaining === 0) {
      return `${convertToGeez(thousands)}፻`;
    } else {
      return `${convertToGeez(thousands)}፻${convertToGeez(remaining)}`;
    }
  } else if (number <= 100000) {
    const tensThousand = Math.floor(number / 10000);
    const remaining = number % 10000;
    if (number === 100000) {
      return `${geezSymbolsTens[0]}${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}`;
    } else if (remaining === 0) {
      return `${geezSymbols[tensThousand - 1]}፻፻`;
    } else {
      return `${tensThousand === 1 ? "" : geezSymbols[tensThousand - 1]
        }፻፻${convertToGeez(remaining)}`;
    }
  } else if (number <= 1000000) {
    const hundredsThousand = Math.floor(number / 10000);
    const remaining = number % 10000;
    if (number === 1000000) {
      return `${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}`;
    } else if (remaining === 0) {
      return `${convertToGeez(hundredsThousand)}፻፻`;
    } else {
      return `${convertToGeez(hundredsThousand)}፻፻${convertToGeez(
        remaining
      )}`;
    }
  } else if (number <= 10000000) {
    //Below 10 million
    const onesMillion = Math.floor(number / 10000);
    const remaining = number % 10000;
    if (number === 10000000) {
      return `${geezSymbols[0]}${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}`;
    } else if (remaining === 0) {
      return `${geezSymbols[onesMillion - 1]}፻፻፻`;
    } else {
      return `${convertToGeez(onesMillion)}፻፻${convertToGeez(remaining)}`;
    }
  } else {
    // below 100 million
    const tensMillions = Math.floor(number / 10000);
    const remaining = number % 10000;
    if (number === 100000000) {
      return `${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]}${geezSymbolsHundreds[0]} maximum!`;
    } else if (remaining === 0) {
      return `${convertToGeez(tensMillions)}፻፻፻`;
    } else {
      return `${convertToGeez(tensMillions)}፻፻${convertToGeez(remaining)}`;
    }
  }
}

function isMobile() {
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
}

