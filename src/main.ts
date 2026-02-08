import jsPDF from "jspdf";
import p5 from "p5";
import Kenat from 'kenat'
import { YearOrDateInput } from "./dataFormater";
import { getDate, getDay, getMonth, getYear } from "date-fns";
const months = ["ታህሳስ-ሐምሌ", "መጋቢት", "ህዳር-ሰኔ", "የካቲት-ጳግሜ", "ጥቅምት-ግንቦት", "ጥር-ነሐሴ", "መስከረም-ሚያዝያ"]
const weeks = ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ", "እሁድ"].reverse()
const allMeris = ["ዘ", "መ", "ን", "በ", "ሀ", "ገ", "ሬ"]
const meriSeries = ["በ", "ን", "ዘ", "ሬ", "ገ", "ሀ", "ን", "መ", "ነ", "ገ", "ት", "ን", "ን", "መ", "ገ", "ሥ", "ት", "ን", "መ",
  "ዘ", "ሬ", "ገ", "በ", "ን", "መ", "ነ", "ሥ", "ሀ"]
const n = 28
const today = new Kenat().getEthiopian()

const A4_W = 2480; // 300dpi
const A4_H = 3508;


const spacing = (Math.PI * 2) / n
const skewWeight = 2 * spacing
let startAngle = 0

function sketch(p: p5) {

  let meriKal: string | null = null, centerX: number, centerY: number, diameter: number
  let selectedDate: null | YearOrDateInput
  let outerDiameter, smallDiameter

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
    if (isMobile()) {
      addNavigationButtons();
    }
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
    drawMonths(p)
    // -------------------
    // showing the days
    // -------------------

    drawDays(p)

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
    drawMeriWeeks(p)
    const minWindow = p.min(p.width, p.height)
    p.stroke(0)
    p.textSize(minWindow * 0.06)
    p.fill(0)
    // if (meriKal)
    //   p.text(meriKal, p.width * 0.9 - p.width / 2, 0) // make it center and adjuest by percent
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
      myInputEvent()
    }
  }
  function myInputEvent() {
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

function savePDF() {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "px",
    format: [A4_W, A4_H],
  });

  // Helper function to create and draw a p5 instance off-screen
  function createPage(drawFn: (p: p5) => void, filename: string, callback: (dataURL: string) => void) {
    new p5((p) => {
      p.setup = () => {
        p.createCanvas(A4_W, A4_H);
        p.pixelDensity(2);
        p.background(255);
        p.translate(A4_W / 2, A4_H / 2);
        drawFn(p);
        // Export as dataURL
        const dataURL = p.canvas.toDataURL("image/jpeg", 0.9);
        callback(dataURL);
        p.remove(); // clean up
      };
    });
  }

  // ---------- PAGE 1 : MONTHS ----------
  createPage(drawMonths, "calendar_months", (dataURL1) => {
    pdf.addImage(dataURL1, "JPEG", 0, 0, A4_W, A4_H);

    // ---------- PAGE 2 : DAYS ----------
    createPage(drawDays, "calendar_days", (dataURL2) => {
      pdf.addPage([A4_W, A4_H], "portrait");
      pdf.addImage(dataURL2, "JPEG", 0, 0, A4_W, A4_H);

      // ---------- PAGE 3 : MERI + WEEKS ----------
      createPage(drawMeriWeeks, "calendar_meri_weeks", (dataURL3) => {
        pdf.addPage([A4_W, A4_H], "portrait");
        pdf.addImage(dataURL3, "JPEG", 0, 0, A4_W, A4_H);

        // Save the PDF
        pdf.save("calendar.pdf");
      });
    });
  });
}
function saveCanvasPreview() {
  // ---------- PAGE 1 : MONTHS ----------
  const page1 = new p5((p) => {
    p.setup = () => {
      p.createCanvas(A4_W, A4_H);
      p.pixelDensity(2);
      p.background(255);
      p.translate(A4_W / 2, A4_H / 2);
      drawMonths(p);
      p.saveCanvas("calendar_months", "png"); // saves first page
      p.remove(); // destroy sketch to free memory
    };
  });

  // ---------- PAGE 2 : DAYS ----------
  const page2 = new p5((p) => {
    p.setup = () => {
      p.createCanvas(A4_W, A4_H);
      p.pixelDensity(2);
      p.background(255);
      p.translate(A4_W / 2, A4_H / 2);
      drawDays(p);
      p.saveCanvas("calendar_days", "png"); // saves second page
      p.remove();
    };
  });

  // ---------- PAGE 3 : MERI + WEEKS ----------
  const page3 = new p5((p) => {
    p.setup = () => {
      p.createCanvas(A4_W, A4_H);
      p.pixelDensity(2);
      p.background(255);
      p.translate(A4_W / 2, A4_H / 2);
      drawMeriWeeks(p);
      p.saveCanvas("calendar_meri_weeks", "png"); // saves third page
      p.remove();
    };
  });
}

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
function drawMonths(p: p5) {
  for (let i = 0; i < months.length; i++) {
    const diameter = Math.min(p.width, p.height) * 0.5;
    const month = months[i]
    const angle = - p.HALF_PI - (i * spacing) + skewWeight
    const monthArcDia = diameter * 2

    p.noFill()

    // const merikalindex = allMeris.findIndex(meri => meri == meriKal)
    // const monthIndex = (-startAngle / spacing) - 5 - merikalindex
    // if (i == monthIndex)
    //   p.fill("red")
    p.arc(0, 0, monthArcDia, monthArcDia, angle, angle + spacing, p.PIE)

    const textRad = 1.9 * diameter / 2
    const x = textRad * p.cos(angle + spacing / 2)
    const y = textRad * p.sin(angle + spacing / 2)
    const minWindow = Math.min(p.width, p.height)
    p.push()
    p.translate(x, y)
    p.rotate(p.PI + angle + spacing / 2)
    p.fill(0)
    p.noStroke()
    p.textSize(minWindow * 0.03)
    p.text(month, 0, 0)
    p.pop()
  }
}
function drawDays(p: p5) {

  for (let i = 1; i <= 7; i++) {
    const angle = -((i + 1) * spacing) + (12 * spacing)

    const diameter = Math.min(p.width, p.height) / 2;
    const outerDiameter = diameter * 1.07
    const dayArcDia = diameter * 2
    const minWindow = Math.min(p.width, p.height)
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

      const dayRad_n = dayDiameter / 2
      const x_n = dayRad_n * p.cos(angle + spacing * 0.3)
      const y_n = dayRad_n * p.sin(angle + spacing * 0.3)
      if (number <= 30) {
        p.push()
        p.translate(x, y)
        p.rotate(angle - p.PI / 2 + spacing / 2)
        p.fill("black")
        p.stroke("red")
        p.textSize(minWindow * 0.03)
        const geezNum = convertToGeez(number)
        p.text(geezNum, 0, 0)

        p.pop()

        p.push()

        p.fill("black")
        p.stroke("black")
        p.translate(x_n, y_n)
        p.rotate(angle - p.PI / 2 + spacing * 0.5)
        p.textSize(minWindow * 0.015)
        p.text(number, 0, 0)

        p.pop()
      }
    }
  }
}
function drawMeriWeeks(p: p5) {

  const diameter = Math.min(p.width, p.height) / 2;
  const smallDiameter = diameter / 2
  for (let i = 0; i < allMeris.length; i++) {
    const angle = (i * spacing) + startAngle - 2 * spacing + skewWeight
    const smallRad = smallDiameter / 2
    const minWindow = Math.min(p.width, p.height)

    const rad = diameter / 2
    const midRad = smallRad + (rad - smallRad) * 0.5

    p.strokeWeight(2)
    p.noFill()

    ringSlice(p, smallDiameter / 2, diameter / 2, angle, angle + spacing);
    p.push()
    const centeringFactor = - spacing / 4

    p.rotate(angle + spacing + centeringFactor)

    p.translate(midRad, 0, 0)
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
    const minWindow = Math.min(p.width, p.height)
    let midRad, xMid, yMid

    midRad = smallRad + (rad - smallRad) * 0.8
    xMid = midRad * p.cos(angle - spacing / 2 - spacing / 4)
    yMid = midRad * p.sin(angle - spacing / 2)

    if (i > 7 && i < 17) { // eliminate unessary weeks to show
      p.pop()
      continue
    }

    p.stroke("black")
    p.noFill()
    ringSlice(p, smallDiameter / 2, diameter / 2, angle - spacing, angle);
    p.push()
    p.translate(xMid, yMid)
    p.noFill()
    p.rotate(p.PI + angle)

    p.stroke("red")
    p.fill("black")
    p.textSize(minWindow * 0.03)
    p.text(weeks[i % 7], 0, 0)
    p.pop()

  }

}
new p5(sketch)

function isMobile() {
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    (navigator as any).msMaxTouchPoints > 0
  );
}

const downloadButton = document.getElementById("download");

if (downloadButton) {

  downloadButton.addEventListener("click", () => {
    savePDF()
  });
}

