import './style.css';
// Load SVG.js
const svgScript = document.createElement('script');
svgScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/svg.js/3.1.2/svg.min.js';
document.head.appendChild(svgScript);

svgScript.onload = () => {
  const sketch = (p) => {
    // tweak 
    let WINDOW_WIDTH = window.innerWidth;
    let WINDOW_HEIGHT = window.innerHeight;
    let FILE_NAME = "blob";
    let SEED = 8;
    let ANTAL = 8;
    let SIZE_MAX = 900;
    let SIZE_MIN = 300 ;
    let SPEED = 1;
    let BAGGRUND = '#ADCCFF';
   
// nix pille

 let GENNEMSIGTIG = 15; // 1-15

    // array af farver
    let colors = ['#EBFFA4', '#ADCCFF', '#CF7DDA', '#372CFF', '#ABFD08', '#DF1212', '#FF8502'];
    let colorIndex = colors[p.floor(p.random(colors.length))];
    let myCanvas;
    let enterCount = 0;
    let circles = [];
    let startAni = false;
    let svg, group;

    function makeFilter() {
      let filter = svg.element('filter').attr('id', 'goo');
      
      filter.add(svg.element('feGaussianBlur').attr({
        in: "SourceGraphic", 
        stdDeviation: 10,
        result: "blur",
      }));
      
      filter.add(svg.element('feColorMatrix').attr({
        in: "blur",
        type: "matrix",
        values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 -2",
        result: "goo",
      }));
      
      filter.add(svg.element('feComposite').attr({
        in: "SourceGraphic",
        in2: "goo",
        operator: "atop",
      }));
      
      return svg.group().attr('filter', 'url(#goo)');
    }

    function makeGradient(color, diameter) {
      // Konverter hex til rgb
      let col = p.color(color);
      let r = p.red(col);
      let g = p.green(col);
      let b = p.blue(col);
      
      // Minimum opacity
      let minOpacity = 0.1;
      
      let layers = Math.floor(10 + 11 * 20); // muligt at ændre 11
      
      // Opret gradient
      let grad = svg.gradient('radial', function(add) {
        add.stop(0, `rgba(${r}, ${g}, ${b}, 1)`);
        add.stop(0.5, `rgba(${r}, ${g}, ${b}, 1)`);
        for (let i = 0; i <= layers; i++) {
          let position = 0.5 + (i / layers) * 0.5; 
          let progress = i / layers; 
          let exponent = 0.5 + 50 * 2;
          let opacity = 1 - Math.pow(progress, exponent);
          opacity = minOpacity + opacity * (1 - minOpacity);
          add.stop(position, `rgba(${r}, ${g}, ${b}, ${opacity})`);
        }
      });
      
      return grad;
    }

    function makeCircleFilter(id, blurAmount) {
      // blur
      let filter = svg.element('filter').attr('id', id);
      filter.add(svg.element('feGaussianBlur').attr({
        in: "SourceGraphic", 
        stdDeviation: blurAmount,
        result: "blur",
      }));
      return filter;
    }

    // cirkel klasse
    function Circle(x, y, d, c, xspeed, yspeed, index) {
      this.x = x;
      this.y = y;
      this.d = d;
      this.c = c;
      this.xspeed = xspeed;
      this.yspeed = yspeed;
      
      //  gradient
      let circleGradient = makeGradient(c, d);
      let blurAmount = 3 * GENNEMSIGTIG; // Max blur = 15
      let filterId = 'blur-' + index;
      makeCircleFilter(filterId, blurAmount);
      
      // Opret SVG cirkel med gradient og blur filter
      this.el = svg.circle(d).center(x, y).fill(circleGradient).attr('filter', `url(#${filterId})`);
      group.add(this.el);

      this.drawCircle = function () {
        this.el.center(this.x, this.y);
      };

      this.moveCircle = function () {
        this.x += this.xspeed;
        this.y += this.yspeed;

        // bounce på sider når centrum rammer kanten
        if (this.x > p.width || this.x < 0) {
          this.xspeed *= -1;
          // Sørg for at cirklen holder sig indenfor
          this.x = Math.max(0, Math.min(p.width, this.x));
        }
        // bounce top/bund når centrum rammer kanten
        if (this.y > p.height || this.y < 0) {
          this.yspeed *= -1;
          // Sørg for at cirklen holder sig indenfor
          this.y = Math.max(0, Math.min(p.height, this.y));
        }
      };
    }

    p.setup = () => {
      myCanvas = p.createCanvas(WINDOW_WIDTH, WINDOW_HEIGHT);
      myCanvas.parent('app');
      p.randomSeed(SEED);
      p.noStroke();
      
      myCanvas.style('display', 'none');
      svg = SVG().addTo('#app').size(WINDOW_WIDTH, WINDOW_HEIGHT);
      svg.rect(WINDOW_WIDTH, WINDOW_HEIGHT).fill(BAGGRUND);
      group = makeFilter();

      // loop der laver cirkler
      for (let i = 0; i < ANTAL; i++) {
        let d = p.random(SIZE_MIN, SIZE_MAX);
        let c = colorIndex;
        let xs = p.random(-SPEED, SPEED);
        let ys = p.random(-SPEED, SPEED);
        circles[i] = new Circle(
          p.random(d/2, p.width - d/2),
          p.random(d/2, p.height - d/2),
          d,
          c,
          xs,
          ys,
          i
        );
      }
    };

    p.draw = () => {
 
      for (let i = 0; i < circles.length; i++) {
        circles[i].drawCircle();
        if (startAni) {
          circles[i].moveCircle();
        }
      }
    };

    // gemmer screenshot af SVG (blob-mønsteret)
    p.keyPressed = () => {
      // hjælpefunktion: navngiver med det rigtige tal
      const formatNumberLength = (num, length) => {
        let r = '' + num;
        while (r.length < length) {
          r = '0' + r;
        }
        return r;
      };
      
      // ENTER - gem SVG som PNG
      if (p.keyCode === p.ENTER) {
        let formatted = formatNumberLength(enterCount, 3);
        
        // Konverter SVG til PNG og download
        const svgElement = svg.node;
        const svgData = new XMLSerializer().serializeToString(svgElement);
        const canvas = document.createElement('canvas');
        canvas.width = WINDOW_WIDTH;
        canvas.height = WINDOW_HEIGHT;
        const ctx = canvas.getContext('2d');
        
        const img = new Image();
        const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = function() {
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(url);
          
          canvas.toBlob(function(blob) {
            const link = document.createElement('a');
            link.download = FILE_NAME + formatted + '.png';
            link.href = URL.createObjectURL(blob);
            link.click();
          });
        };
        
        img.src = url;
        enterCount++;
      }

      if (p.key === ' ') {
        startAni = !startAni;
      }
    };
  };

  new p5(sketch);
};