const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const synopsisDir = __dirname;
const buildDir = path.join(synopsisDir, 'build_docx');
const wordDir = path.join(buildDir, 'word');
const mediaDir = path.join(wordDir, 'media');
const relsDir = path.join(buildDir, '_rels');
const wordRelsDir = path.join(wordDir, '_rels');

// Clean and recreate directories
if (fs.existsSync(buildDir)) {
  fs.rmSync(buildDir, { recursive: true, force: true });
}
fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(wordDir, { recursive: true });
fs.mkdirSync(mediaDir, { recursive: true });
fs.mkdirSync(relsDir, { recursive: true });
fs.mkdirSync(wordRelsDir, { recursive: true });

// Copy diagram images into media/
const diagramFiles = [
  'diagram_4_1.png',
  'diagram_4_2.png',
  'diagram_4_3.png',
  'diagram_4_4.png',
  'diagram_4_5.png'
];

for (const d of diagramFiles) {
  const src = path.join(synopsisDir, d);
  const dest = path.join(mediaDir, d);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Copied ${d} to media/`);
  } else {
    console.warn(`Warning: ${src} not found!`);
  }
}

// 1. [Content_Types].xml
const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>`;
fs.writeFileSync(path.join(buildDir, '[Content_Types].xml'), contentTypesXml, 'utf8');

// 2. _rels/.rels
const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;
fs.writeFileSync(path.join(relsDir, '.rels'), rootRelsXml, 'utf8');

// 3. word/_rels/document.xml.rels
const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdHeader1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/diagram_4_1.png"/>
  <Relationship Id="rIdImg2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/diagram_4_2.png"/>
  <Relationship Id="rIdImg3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/diagram_4_3.png"/>
  <Relationship Id="rIdImg4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/diagram_4_4.png"/>
  <Relationship Id="rIdImg5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/diagram_4_5.png"/>
</Relationships>`;
fs.writeFileSync(path.join(wordRelsDir, 'document.xml.rels'), docRelsXml, 'utf8');

// 4. word/styles.xml
const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:sz w:val="24"/>
        <w:szCs w:val="24"/>
        <w:color w:val="000000"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto" w:after="120"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>

  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="240" w:after="120" w:line="360" w:lineRule="auto"/>
      <w:outlineLvl w:val="0"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
      <w:b/>
      <w:sz w:val="32"/>
      <w:szCs w:val="32"/>
    </w:rPr>
  </w:style>

  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:pPr>
      <w:spacing w:before="180" w:after="90" w:line="360" w:lineRule="auto"/>
      <w:outlineLvl w:val="1"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
      <w:b/>
      <w:sz w:val="28"/>
      <w:szCs w:val="28"/>
    </w:rPr>
  </w:style>
</w:styles>`;
fs.writeFileSync(path.join(wordDir, 'styles.xml'), stylesXml, 'utf8');

// 5. word/header1.xml
// Header text: Title of the Mini-project (11pt Times New Roman, with bottom border)
const headerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr>
        <w:bottom w:val="single" w:sz="6" w:space="4" w:color="000000"/>
      </w:pBdr>
      <w:spacing w:after="0" w:line="240" w:lineRule="auto"/>
      <w:jc w:val="left"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:t>Title of the Mini-project: Bengaluru Newcomer Marketplace</w:t>
    </w:r>
  </w:p>
</w:hdr>`;
fs.writeFileSync(path.join(wordDir, 'header1.xml'), headerXml, 'utf8');

// 6. word/footer1.xml
// Footer: Table with 3 columns:
// Left: Department of Computer Science and Engineering, AIT
// Center: AY-(2025-26)
// Right: Page number
const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr>
        <w:top w:val="single" w:sz="4" w:space="4" w:color="CCCCCC"/>
      </w:pBdr>
      <w:tabs>
        <w:tab w:val="center" w:pos="4680"/>
        <w:tab w:val="right" w:pos="9360"/>
      </w:tabs>
      <w:spacing w:after="0" w:line="240" w:lineRule="auto"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="18"/>
        <w:szCs w:val="18"/>
      </w:rPr>
      <w:t>Department of Computer Science and Engineering, AIT</w:t>
    </w:r>
    <w:r>
      <w:tab/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="18"/>
        <w:szCs w:val="18"/>
      </w:rPr>
      <w:t>AY-(2025-26)</w:t>
    </w:r>
    <w:r>
      <w:tab/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="18"/>
        <w:szCs w:val="18"/>
      </w:rPr>
      <w:fldSimple w:instr="PAGE"/>
    </w:r>
  </w:p>
</w:ftr>`;
fs.writeFileSync(path.join(wordDir, 'footer1.xml'), footerXml, 'utf8');

// Helper functions for building OpenXML document elements
function escapeXml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function p(text, options = {}) {
  const {
    bold = false,
    italic = false,
    size = 24, // 24 half-pts = 12 pt
    align = 'both', // justify
    spaceAfter = 120,
    spaceBefore = 0,
    line = 360, // 1.5 line spacing
    bullet = false
  } = options;

  let pPr = `<w:pPr>`;
  if (align) pPr += `<w:jc w:val="${align}"/>`;
  pPr += `<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="${line}" w:lineRule="auto"/>`;
  if (bullet) {
    pPr += `<w:ind w:left="360" w:hanging="240"/>`;
  }
  pPr += `</w:pPr>`;

  let rPr = `<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`;
  if (bold) rPr += `<w:b/>`;
  if (italic) rPr += `<w:i/>`;
  rPr += `</w:rPr>`;

  const bulletChar = bullet ? '•  ' : '';
  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escapeXml(bulletChar + text)}</w:t></w:r></w:p>`;
}

function heading1(text) {
  return `<w:p>
    <w:pPr>
      <w:spacing w:before="240" w:after="120" w:line="360" w:lineRule="auto"/>
      <w:jc w:val="left"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="32"/>
        <w:szCs w:val="32"/>
      </w:rPr>
      <w:t>${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function heading2(text) {
  return `<w:p>
    <w:pPr>
      <w:spacing w:before="180" w:after="90" w:line="360" w:lineRule="auto"/>
      <w:jc w:val="left"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="28"/>
        <w:szCs w:val="28"/>
      </w:rPr>
      <w:t>${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function pageBreak() {
  return `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
}

function tableCaption(text) {
  return `<w:p>
    <w:pPr>
      <w:spacing w:before="140" w:after="60" w:line="240" w:lineRule="auto"/>
      <w:jc w:val="both"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:t>${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function diagramCaption(text) {
  return `<w:p>
    <w:pPr>
      <w:spacing w:before="80" w:after="160" w:line="240" w:lineRule="auto"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:t>${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function imageDrawing(rId, cx, cy) {
  return `<w:p>
    <w:pPr>
      <w:spacing w:before="100" w:after="60" w:line="240" w:lineRule="auto"/>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:r>
      <w:drawing>
        <wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
          <wp:extent cx="${cx}" cy="${cy}"/>
          <wp:docPr id="${rId.replace('rId', '')}" name="Diagram"/>
          <wp:cNvGraphicFramePr>
            <a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/>
          </wp:cNvGraphicFramePr>
          <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
            <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
              <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:nvPicPr>
                  <pic:cNvPr id="0" name="diagram.png"/>
                  <pic:cNvPicPr/>
                </pic:nvPicPr>
                <pic:blipFill>
                  <a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>
                  <a:stretch><a:fillRect/></a:stretch>
                </pic:blipFill>
                <pic:spPr>
                  <a:xfrm>
                    <a:off x="0" y="0"/>
                    <a:ext cx="${cx}" cy="${cy}"/>
                  </a:xfrm>
                  <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                </pic:spPr>
              </pic:pic>
            </a:graphicData>
          </a:graphic>
        </wp:inline>
      </w:drawing>
    </w:r>
  </w:p>`;
}

// Generate document.xml
let docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:v="urn:schemas-microsoft-com:vml"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w10="urn:schemas-microsoft-com:office:word"
            xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
            xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
`;

// =========================================================================
// COVER PAGE (Strictly following Page 1 Screenshot & OCR)
// =========================================================================
docXml += `
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="100" w:after="40" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t>Acharya Institute of Technology</w:t></w:r>
</w:p>
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="40" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:t>Department of Computer Science and Engineering</w:t></w:r>
</w:p>
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="140" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t>Academic Year – (2025-26)</w:t></w:r>
</w:p>

<!-- Horizontal divider line -->
<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="0" w:after="240" w:line="240" w:lineRule="auto"/></w:pPr></w:p>

<!-- Mini-project Group No Box on right -->
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9360" w:type="dxa"/>
    <w:jc w:val="center"/>
    <w:tblBorders>
      <w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/>
      <w:insideH w:val="none"/><w:insideV w:val="none"/>
    </w:tblBorders>
  </w:tblPr>
  <w:tr>
    <w:tc>
      <w:tcPr><w:tcW w:w="6000" w:type="dxa"/></w:tcPr>
      <w:p><w:r><w:t></w:t></w:r></w:p>
    </w:tc>
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="3360" w:type="dxa"/>
        <w:tcBorders>
          <w:top w:val="single" w:sz="8" w:color="000000"/>
          <w:left w:val="single" w:sz="8" w:color="000000"/>
          <w:bottom w:val="single" w:sz="8" w:color="000000"/>
          <w:right w:val="single" w:sz="8" w:color="000000"/>
        </w:tcBorders>
      </w:tcPr>
      <w:p>
        <w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60" w:line="240" w:lineRule="auto"/></w:pPr>
        <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/></w:rPr><w:t>  Mini-project Group No: [  ____  ]</w:t></w:r>
      </w:p>
    </w:tc>
  </w:tr>
</w:tbl>

<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="400" w:after="160" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:i/><w:sz w:val="24"/></w:rPr><w:t>Mini-project [BCS586] Synopsis on</w:t></w:r>
</w:p>

<!-- Title: 22 Size, Bold, Times New Roman -->
<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="200" w:after="450" w:line="360" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="44"/><w:szCs w:val="44"/></w:rPr><w:t>Bengaluru Newcomer Marketplace: A Trust-Aware Platform for Verified Local Assistance and Service Coordination</w:t></w:r>
</w:p>

<w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="100" w:after="100" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:i/><w:sz w:val="24"/></w:rPr><w:t>Submitted by</w:t></w:r>
</w:p>

<!-- Submitted By Table -->
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9360" w:type="dxa"/>
    <w:jc w:val="center"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:color="000000"/>
      <w:left w:val="single" w:sz="6" w:color="000000"/>
      <w:bottom w:val="single" w:sz="6" w:color="000000"/>
      <w:right w:val="single" w:sz="6" w:color="000000"/>
      <w:insideH w:val="single" w:sz="4" w:color="000000"/>
      <w:insideV w:val="single" w:sz="4" w:color="000000"/>
    </w:tblBorders>
  </w:tblPr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>Sl. No</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>Student USN</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>Student Name</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2000" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="22"/></w:rPr><w:t>Signature</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>1.</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 1 USN]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 1 Name]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2000" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t></w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>2.</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 2 USN]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 2 Name]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2000" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t></w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>3.</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 3 USN]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 3 Name]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2000" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t></w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>4.</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 4 USN]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t>[Student 4 Name]</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2000" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="80" w:after="80"/></w:pPr><w:r><w:t></w:t></w:r></w:p></w:tc>
  </w:tr>
</w:tbl>

<w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="350" w:after="140" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/></w:rPr><w:t>Date of Submission: [Date of Submission, e.g., November 2026]</w:t></w:r>
</w:p>

<w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="250" w:after="140" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/></w:rPr><w:t>Name of the Mini-project Guide with Designation: [Guide Name, Designation]</w:t></w:r>
</w:p>

<w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="250" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>
  <w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:b/><w:sz w:val="24"/></w:rPr><w:t>Signature of the Mini-project Guide with Date: ________________________________</w:t></w:r>
</w:p>
`;

// End of Cover Page - Page Break
docXml += pageBreak();

// =========================================================================
// ABSTRACT (Strictly 3-4 paragraphs, max 3/4 page, no results)
// =========================================================================
docXml += heading1('Abstract');

docXml += p(
  'Rapid economic expansion and premier educational infrastructure draw tens of thousands of students, relocating IT professionals, and migrant families to Bengaluru every month. Relocating to an unfamiliar metropolitan environment induces acute logistical anxiety regarding paying guest (PG) hygiene, lease deposit fairness, transit connectivity, and local municipal civic procedures. The proposed Bengaluru Newcomer Marketplace resolves this urban integration barrier by establishing a secure peer-to-peer digital assistance platform connecting newcomers directly with verified, experienced local residents. This initiative delivers profound societal impact by empowering knowledgeable residents to monetize their localized experiential expertise while providing vulnerable newcomers with empathetic, accompanied local guidance.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'Existing digital directories, map aggregators, and commercial rental brokers provide fragmented coordinate data or unvetted commercial listings, failing to deliver personalized, trustworthy, accompanied human guidance for newcomers. The objective of this mini-project is to design, develop, and evaluate a full-stack marketplace featuring a multi-criteria matching engine with Bayesian reputation smoothing, weekly availability slot locking, and an end-to-end transactional booking workflow coordinating assistance between newcomers and local experts.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'Grounded in recent advancements in location-aware recommendation systems and prior-weighted rating designs, the system is implemented using a decoupled three-tier architecture comprising a React Native (Expo) mobile client, a Node.js and Express RESTful API, and a relational MySQL database. The matching engine evaluates candidate experts through a linear utility blend incorporating service task coverage, neighborhood familiarity, Bayesian-smoothed trust scores, spoken language alignment, and weekly slot availability.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'The mini-project successfully establishes an explainable, trust-resilient marketplace architecture that eliminates reliance on unverified online forums and commercial brokers, fostering a safer, more welcoming urban integration experience for Bengaluru newcomers while establishing a replicable framework for urban transition assistance.',
  { line: 360, spaceAfter: 180 }
);

docXml += pageBreak();

// =========================================================================
// 1. INTRODUCTION (History 7-8 lines, Existing 4-5 sentences, Problem 1-2 + 2-3 sentences)
// =========================================================================
docXml += heading1('1. Introduction');

docXml += p(
  'The evolution of peer-to-peer (P2P) service marketplaces and location-based human assistance platforms began with early online classifieds and ride-sharing systems, gradually maturing into collaborative consumption networks. While first-generation gig platforms commoditized manual labor and generalized freelancing, the rapid expansion of modern megacities has generated an emergent need for specialized "hyperlocal tacit knowledge" transfer. Urban newcomers routinely navigate complex local challenges—such as identifying reliable paying guest (PG) accommodations, assessing lease deposits, establishing optimal transit pass routes, and managing municipal civic documentation—that static digital maps and algorithmic aggregators cannot solve. Over the past decade, the transition from desktop web directories to mobile-first transactional ecosystems has demonstrated that human-in-the-loop guidance offers unprecedented trust and contextual adaptability, forming the technological foundation for modern newcomer assistance networks.',
  { line: 360, spaceAfter: 140 }
);

docXml += p(
  'Currently, newcomers to Bengaluru depend predominantly on informal social media groups, unmoderated messaging boards, real estate brokers, and static directory search engines. These existing systems suffer from severe structural shortcomings, including a rampant prevalence of accommodation scams, aggressive broker commissions, stale information, and a total absence of verified identity accountability. Furthermore, static map services can identify geographic coordinates but cannot evaluate neighborhood safety corridors, negotiate tenant rental agreements, or walk a newcomer through municipal office documentation. Consequently, newcomers face heightened financial risk, disorientation, and vulnerability without any recourse or structured booking guarantees.',
  { line: 360, spaceAfter: 140 }
);

docXml += p(
  'The fundamental problem addressed in this mini-project is the lack of a secure, transparent, and trust-aware digital platform where newcomers can discover and book verified local residents for accompanied urban assistance without falling prey to commercial exploitation. To resolve this, the proposed Bengaluru Newcomer Marketplace implements a comprehensive mobile platform backed by a REST API that pairs newcomers with local experts through multi-attribute scoring, Bayesian reputation smoothing, weekly availability scheduling, and structured booking state transitions. This project is of vital importance in computer science and urban mobility, as it bridges algorithmic matching theory with real-world socioeconomic integration and transactional safety.',
  { line: 360, spaceAfter: 180 }
);

docXml += pageBreak();

// =========================================================================
// 2. LITERATURE SURVEY (Last 3 years only: 2024-2026, 6 papers, 3-4 sentences each)
// =========================================================================
docXml += heading1('2. Literature Survey (Last three years publications and works only)');

docXml += p(
  'The paper titled "Balancing Producer Fairness and Efficiency via Prior-Weighted Rating System Design" (2024) by T. Ma, M. S. Bernstein, R. Johari, and N. Garg investigates reputation systems in digital marketplaces and demonstrates that raw arithmetic averages unfairly penalize new producers due to early evaluation noise. The authors propose a Bayesian prior-weighted smoothing formulation that anchors early scores to a platform baseline, effectively balancing consumer efficiency with producer fairness. However, their work remains theoretical and simulated without an empirical mobile marketplace implementation. The proposed mini-project adopts this Bayesian smoothing formulation directly into its matching engine with empirical parameters (C = 5, m = 4.0), preventing single-review distortion while maintaining cold-start fairness for newly verified local experts.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'In "A Location-Aware Recommendation System (LARES) Combining Rating and Geographical Similarity" (2026), Hamidah, A. S. Nugroho, D. I. Sensuse, and B. Prasetiyo propose a collaborative framework that integrates geographical proximity with rating similarity to overcome severe data sparsity in location-sensitive service discovery. Their findings demonstrate that blending spatial and qualitative signals yields significantly lower error rates in user matching. Nonetheless, their approach relies on historical user-item interaction matrices, which completely fail for first-time urban newcomers lacking prior transaction history. The proposed mini-project overcomes this limitation by implementing a query-time linear utility formulation combining task coverage, neighborhood knowledge, and availability slots.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'The study "What tourists seek in peer-to-peer tour experiences? A topic modeling approach of online reviews" (2025) by X. Zhang, G. Pan, F. Meng, and J. Tang analyzes 211,610 reviews of local peer-led services and establishes that consumers prioritize interpersonal reassurance, safety navigation, and authentic tacit insights over algorithmic recommendations. Their analysis confirms that accompanied human assistance provides irreplaceable value during spatial orientation. However, their scope is confined strictly to leisure tourism, ignoring critical relocation needs such as housing inspection and civic onboarding. The proposed mini-project expands peer assistance across four vital newcomer domains, including rental due-diligence and municipal guidance.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'In "A Hybrid Feature and Trust-Aggregation Recommender System in the Social Internet of Things" (2024), A. Khelloufi et al. develop a trust-centric recommendation architecture designed to eliminate malicious and Sybil identities in decentralized service environments. Their model demonstrates that combining contextual features with explicit trust verification shields systems from collusive feedback. However, their architecture focuses on automated IoT nodes and lacks human service scheduling constraints or double-booking prevention. The proposed mini-project adapts these principles by enforcing verified transaction gatekeeping and database-level concurrency locks.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'The research by C. Ceccarini, V. Nisi, and C. Prandi titled "Exploring proximity-based recommendation criteria as a tool for information exchange and interactions between locals and tourists" (2023) examines matchmaking between non-residents and local community members, reporting that user trust and personal safety represent the paramount adoption barriers. Their survey underscores the necessity of identity vetting and structured engagement protocols. Nevertheless, their project remained exploratory and did not engineer a functional booking or commission-tracking application. The proposed mini-project implements an end-to-end operational software stack featuring availability grids, request approvals, and post-service verified review integrity.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'In the economic analysis "Controlling Fake Reviews" (2024), Y. Yasui models platform game theory and demonstrates that unconstrained review forms incentivize fraudulent rating collusion among marketplace sellers. The study concludes that incorporating verified purchase requirements alongside monetary transaction fees creates decisive economic disincentives against rating manipulation. However, the model lacks software architectural validation. The proposed mini-project incorporates these economic defenses by binding reviews strictly to completed booking IDs and recording a transparent commission split on every transaction.',
  { line: 360, spaceAfter: 180 }
);

docXml += pageBreak();

// =========================================================================
// 3. OBJECTIVES (Point-wise with bullets, max 1 line each)
// =========================================================================
docXml += heading1('3. Objectives');

docXml += p('The objectives of the mini-project that need to be achieved are as follows:', { line: 360, spaceAfter: 100 });

docXml += p('Objective-1: To design and develop an intuitive, responsive cross-platform mobile application using React Native and Expo for newcomers and local experts.', { bullet: true, line: 360, spaceAfter: 80 });
docXml += p('Objective-2: To implement a secure, stateless user authentication system utilizing bcrypt password hashing and JSON Web Tokens (JWT).', { bullet: true, line: 360, spaceAfter: 80 });
docXml += p('Objective-3: To develop a multi-attribute expert search and matching algorithm incorporating service task coverage, neighborhood locality, spoken languages, and weekly availability.', { bullet: true, line: 360, spaceAfter: 80 });
docXml += p('Objective-4: To formulate and integrate a Bayesian reputation smoothing algorithm that prevents review distortion and mitigates cold-start bias.', { bullet: true, line: 360, spaceAfter: 80 });
docXml += p('Objective-5: To construct a relational MySQL database schema enforcing transactional concurrency locks to eliminate double-booking of expert availability slots.', { bullet: true, line: 360, spaceAfter: 80 });
docXml += p('Objective-6: To engineer an end-to-end booking lifecycle managing requested, accepted, rejected, completed, and cancelled states with transparent commission logging.', { bullet: true, line: 360, spaceAfter: 80 });
docXml += p('Objective-7: To implement a verified review and rating module restricted strictly to authenticated newcomers following completed service engagements.', { bullet: true, line: 360, spaceAfter: 180 });

docXml += pageBreak();

// =========================================================================
// 4. PROPOSED METHODOLOGY (Overview, Data, 5 Diagrams, Equations)
// =========================================================================
docXml += heading1('4. Proposed Methodology');

docXml += p(
  'The proposed methodology adopts a decoupled, client-server three-tier software architecture engineered specifically to support seamless mobile interactions between city newcomers and local experts. The client presentation tier is built using React Native and Expo, offering dedicated role-driven interface stacks for newcomers and experts while sharing a unified authentication gateway. The application logic tier comprises a modular Node.js and Express RESTful API responsible for token validation, query-time expert matching, concurrency-controlled booking state management, and transactional review logging. The persistence tier utilizes a normalized relational MySQL database schema that guarantees ACID compliance and structural referential integrity across all user, service, schedule, and transaction records.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'Data collection and localization for the Bengaluru metropolis involved seeding twenty-five prominent urban neighborhoods (e.g., Koramangala, Indiranagar, HSR Layout, Whitefield, Malleshwaram, BTM Layout), eight regional languages (Kannada, English, Hindi, Tamil, Telugu, Malayalam, Bengali, Marathi), and eleven specialized assistance services structured under four newcomer categories: Housing & Relocation Due-Diligence, City Exploration & Living Orientation, Daily Transit & Metro Route Optimization, and Municipal Civic Procedures Assistance.',
  { line: 360, spaceAfter: 120 }
);

// Diagram 4.1
docXml += imageDrawing('rIdImg1', 5486400, 3200400);
docXml += diagramCaption('Diagram 4.1: Overall System Architecture of the Newcomer and Local Expert Assistance Platform');

docXml += heading2('4.1. User Workflows and Interaction Design');

docXml += p(
  'The Newcomer workflow guides the user through registration, credential hashing, and JWT token issuance. Upon logging in, the newcomer browses service categories, specifies distinct needs, selects preferred localities, and queries the matching engine. The application renders ranked expert profile cards equipped with dynamic explainability reason chips, transparent pricing, and past verified reviews. The newcomer selects a free weekly slot, enters location instructions, and initiates a booking request stored with status "requested". Once the expert accepts, the newcomer performs a mock payment and subsequently unlocks the verified review window upon service delivery.',
  { line: 360, spaceAfter: 120 }
);

// Diagram 4.2
docXml += imageDrawing('rIdImg2', 5486400, 2248500);
docXml += diagramCaption('Diagram 4.2: Newcomer User Registration, Search, and Booking Workflow');

docXml += p(
  'The Local Expert workflow allows residents to register as service providers, configure their residency background, and define their operational parameters. Experts specify familiar Bengaluru localities via link tables, select spoken languages, and assign custom hourly or per-visit prices to offered services. Furthermore, experts configure a weekly availability grid encompassing twenty-one distinct weekday intervals (Morning, Afternoon, Evening). When incoming booking requests arrive, the expert reviews newcomer notes and exercises an accept or decline decision.',
  { line: 360, spaceAfter: 120 }
);

// Diagram 4.3
docXml += imageDrawing('rIdImg3', 5486400, 2248500);
docXml += diagramCaption('Diagram 4.3: Local Expert Registration, Profile Setup, and Availability Slot Management Workflow');

docXml += heading2('4.2. Concurrency Control and Booking State Transitions');

docXml += p(
  'To prevent conflicting engagements and race conditions, the booking service executes inside a MySQL database transaction. When a newcomer requests a slot, the system executes a "SELECT ... FOR UPDATE" lock to verify that the expert has no existing booking in "requested" or "accepted" state for that exact date and time interval. The booking transitions through a formal finite state machine: starting at "requested", transitioning to "accepted" (or "rejected"), moving to "completed" upon verified service fulfillment, and supporting pre-service "cancelled" states. Mock payment records a twenty percent platform fee while disbursing eighty percent direct earnings to the expert.',
  { line: 360, spaceAfter: 120 }
);

// Diagram 4.4
docXml += imageDrawing('rIdImg4', 5486400, 2496300);
docXml += diagramCaption('Diagram 4.4: End-to-End Booking Request and Response State Machine Workflow');

docXml += heading2('4.3. Multi-Attribute Matching and Bayesian Trust Formulation');

docXml += p(
  'Candidate experts are evaluated using a multi-criteria scoring function that balances task requirements, geographic knowledge, reputation reliability, language fluency, and schedule availability. Rather than penalizing versatile experts with standard Jaccard intersection metrics, the service dimension computes set coverage: S = (needs expert offers) / (needs user selected). Locality coverage L evaluates to 1.0 if the expert operates in the requested neighborhood, and 0.0 otherwise. Language alignment G computes the proportion of requested languages spoken by the expert, and availability A evaluates whether the expert is free during the requested weekly time slot.',
  { line: 360, spaceAfter: 120 }
);

docXml += p(
  'Reputation trust T applies Bayesian shrinkage smoothing based on Ma et al. (2024). Raw arithmetic averages allow a newly joined expert with a single 5.0 rating to unfairly outrank an established expert with fifty 4.8 ratings. Bayesian smoothing anchors the expert score to the platform prior baseline (m = 4.0) with a prior weight of C = 5 reviews:',
  { line: 360, spaceAfter: 80 }
);

// Formula paragraph
docXml += p(
  'Smoothed Rating = (C * m + rating_sum) / (C + rating_count),       T = (Smoothed Rating - 1) / 4',
  { bold: true, align: 'center', line: 280, spaceAfter: 80 }
);

docXml += p(
  'Score = 0.40 * S + 0.20 * L + 0.20 * T + 0.10 * G + 0.10 * A',
  { bold: true, align: 'center', line: 280, spaceAfter: 120 }
);

// Table 4.1
docXml += tableCaption('Table 4.1: Mathematical Symbolic Representations and Parameter Definitions');
docXml += `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9360" w:type="dxa"/>
    <w:jc w:val="center"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:color="000000"/>
      <w:left w:val="single" w:sz="6" w:color="000000"/>
      <w:bottom w:val="single" w:sz="6" w:color="000000"/>
      <w:right w:val="single" w:sz="6" w:color="000000"/>
      <w:insideH w:val="single" w:sz="4" w:color="000000"/>
      <w:insideV w:val="single" w:sz="4" w:color="000000"/>
    </w:tblBorders>
  </w:tblPr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Symbol</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Parameter Name</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Design Weight</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3760" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Mathematical Formulation &amp; Meaning</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>S</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Service Task Coverage</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>0.40</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3760" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>|Needs(e) ∩ Needs(u)| / |Needs(u)|</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>L</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Locality Familiarity</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>0.20</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3760" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>1.0 if Area(req) ∈ Areas(e), else 0.0</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>T</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Bayesian Smoothed Trust</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>0.20</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3760" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>(Smoothed - 1.0) / 4.0, normalized to [0, 1]</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>G</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Language Alignment</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>0.10</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3760" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>|Langs(e) ∩ Langs(u)| / |Langs(u)|</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="1200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>A</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Weekly Slot Availability</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>0.10</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="3760" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>1.0 if Slot(req) ∈ FreeSlots(e), else 0.0</w:t></w:r></w:p></w:tc>
  </w:tr>
</w:tbl>
`;

// Diagram 4.5
docXml += imageDrawing('rIdImg5', 5486400, 3246120);
docXml += diagramCaption('Diagram 4.5: Multi-Attribute Matching and Bayesian Trust Rating Algorithm Workflow');

docXml += pageBreak();

// =========================================================================
// 5. REQUIREMENTS (Functional, Non-Functional, Software, Hardware, Other)
// =========================================================================
docXml += heading1('5. Requirements');

docXml += heading2('5.1. Functional requirements:');
docXml += p('Newcomer Module Requirements:', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('User Registration and Authentication: The system shall permit newcomers to register and log in securely, generating signed JSON Web Tokens for stateless session authorization.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Category and Need Exploration: The system shall provide structured exploration across four newcomer categories and allow selection of specific local assistance tasks.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Locality and Language Filtering: The platform shall enable newcomers to specify target Bengaluru operational neighborhoods and preferred spoken languages.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Explainable Algorithmic Ranking: The system shall score candidate experts using multi-criteria coverage and Bayesian smoothing, displaying dynamic explainable reason chips on each expert card.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Expert Profile Inspection: The system shall present comprehensive expert profiles detailing residency tenure, offered services, pricing units, spoken languages, and past verified ratings.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Assistance Request Dispatch: The system shall allow newcomers to select available dates and time slots (Morning, Afternoon, Evening) and attach descriptive location instructions.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Lifecycle Status Tracking: The system shall track real-time booking states (requested, accepted, rejected, completed, cancelled) in the user interface.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Mock Payment Simulation: The system shall execute mock payments upon booking acceptance, recording a twenty percent platform commission and eighty percent expert payout.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Verified Review Submission: The system shall enforce that only authenticated newcomers who have completed a booking can submit a one to five-star rating and textual review.', { bullet: true, line: 360, spaceAfter: 120 });

docXml += p('Local Expert Module Requirements:', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('Expert Onboarding and Authentication: The platform shall permit local residents to register with the expert role and authenticate via JWT bearer tokens.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Profile and Knowledge Management: The system shall allow experts to maintain professional biographies, years of Bengaluru residence, and primary occupations.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Neighborhood Operational Area Association: The platform shall enable experts to link multiple familiar Bengaluru neighborhoods from twenty-five pre-seeded localities.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Spoken Language Association: The system shall enable experts to associate fluent communication languages from eight pre-seeded regional languages.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Service Catalog and Custom Pricing: The platform shall enable experts to select offered services and establish customized hourly or per-visit prices.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Weekly Availability Grid Management: The system shall provide an interactive grid allowing experts to activate or deactivate availability across twenty-one distinct weekday intervals.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Booking Decision Handling: The system shall notify experts of incoming requests and provide actions to accept or decline bookings.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Service Delivery Completion: The platform shall enable experts to mark accepted assistance sessions as completed to finalize transactions and disburse earnings.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Earnings and Review Oversight: The system shall calculate cumulative disbursed earnings, track pending amounts in escrow, and display authentic customer feedback.', { bullet: true, line: 360, spaceAfter: 140 });

docXml += heading2('5.2. Non-functional requirements:');
docXml += p('Performance: The ranking engine shall evaluate and rank candidate experts within 300 milliseconds for a standard query across the localized dataset.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Reliability and Concurrency: The system shall prevent race conditions and double-booking using transactional database locking (SELECT ... FOR UPDATE).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Security and Cryptography: Passwords shall be salted and hashed using bcrypt (10 rounds); all authenticated API endpoints shall validate signed JWTs with strict expiration.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Data Integrity: Referential integrity shall be enforced through foreign key constraints with ON DELETE RESTRICT to preserve historical audit logs.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Scalability: The decoupled RESTful architecture shall support horizontal scaling of API instances independently from database storage.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Usability: The mobile user interface shall present clear status badges, explainable reason chips, and immediate validation feedback across all mobile viewports.', { bullet: true, line: 360, spaceAfter: 140 });

docXml += heading2('5.3. Software requirements:');
docXml += p('Operating System: Windows 10/11, Ubuntu Linux 22.04 LTS, or macOS Sonoma.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Runtime Environment: Node.js (version 18.0.0 or higher, tested on v24.16.0).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Backend Web Framework: Express.js (v4.19.2) implementing RESTful route controllers.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Mobile Frontend Framework: React Native with Expo SDK (v51.0.0).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Mobile Navigation Libraries: React Navigation (Native Stack v6.9.26 and Bottom Tabs v6.5.20).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Database Management System: MySQL Server 8.0+ Community Edition with InnoDB storage engine.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Database Connector: mysql2/promise (v3.9.7) connection pooling with SQLite zero-config fallback.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Authentication Utilities: bcryptjs (v2.4.3) for credential hashing and jsonwebtoken (v9.0.2).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Development Environment: Visual Studio Code, Postman API Client, and Git Version Control.', { bullet: true, line: 360, spaceAfter: 140 });

docXml += heading2('5.4. Hardware requirements:');
docXml += p('Development Workstation Processor: Intel Core i5 / AMD Ryzen 5 (quad-core 2.4 GHz or higher).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Workstation Memory: Minimum 8 GB RAM (16 GB recommended for concurrent Metro bundler execution).', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Storage: Minimum 10 GB free solid-state drive (SSD) storage for dependencies and database storage.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Display Resolution: 1920 x 1080 Full HD display monitor.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Target Mobile Testing Device: Android physical device (Android 10.0+) or iOS device (iOS 14.0+) running Expo Go, or Android Virtual Device (AVD).', { bullet: true, line: 360, spaceAfter: 140 });

docXml += heading2('5.5. Other requirements:');
docXml += p('Network Bandwidth: Active local Wi-Fi or broadband connection supporting HTTP/REST communication between the mobile client and backend API host.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Stateless Client-Side Storage: Device storage access via Expo SecureStore for encrypted persistence of authentication bearer tokens.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Cross-Platform Compatibility: Seamless execution across both Android and iOS mobile platforms through Expo runtime abstraction.', { bullet: true, line: 360, spaceAfter: 180 });

docXml += pageBreak();

// =========================================================================
// 6. DELIVERABLES AND USE CASES
// =========================================================================
docXml += heading1('6. Deliverables and Use cases');

docXml += heading2('6.1. Deliverables');

docXml += p('Intermediate Deliverables:', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('Mini-Project Synopsis Document: Academic proposal outlining project scope, literature survey, methodology, requirements, and execution timeline.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Software Requirements Specification (SRS): Comprehensive formal document delineating all functional and non-functional specifications.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('System Architecture & Database Schema Design: Architectural diagrams, relational schemas (DDL), and entity-relationship models for the marketplace.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('RESTful API Endpoint Documentation: Detailed endpoint schemas specifying request payloads, responses, headers, and error codes.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('UI/UX Wireframes and Navigation Prototypes: Screen blueprints illustrating newcomer and expert mobile workflows.', { bullet: true, line: 360, spaceAfter: 120 });

docXml += p('Final Deliverables:', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('Cross-Platform Mobile Application: Production-ready React Native (Expo) app supporting Newcomer and Expert role experiences.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Backend RESTful Web Service: Robust Node.js and Express API implementing authentication, ranking algorithms, and booking state machines.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Localized Relational Database: MySQL 8.0 schema pre-seeded with 25 Bengaluru localities, 8 languages, 11 services, and benchmark profiles.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Algorithmic Matching Engine: Tested ranking service implementation featuring Bayesian reputation smoothing and sensitivity verification.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Final Mini-Project Technical Report: Comprehensive academic report documenting implementation, test cases, and evaluation results.', { bullet: true, line: 360, spaceAfter: 60 });
docXml += p('Project Demonstration Suite: Verified demo scripts, recorded walkthroughs, and presentation slides for academic evaluation.', { bullet: true, line: 360, spaceAfter: 140 });

docXml += heading2('6.2. Use cases');

docXml += p('Use Case 1 (UC-1): Newcomer Seeking PG Due-Diligence and Booking a Local Expert', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('• Primary Actor: Relocating Student Newcomer (Rohit Verma)', { line: 360, spaceAfter: 40 });
docXml += p('• Preconditions: Newcomer is authenticated and holds a valid JWT token.', { line: 360, spaceAfter: 40 });
docXml += p('• Description: The newcomer launches the mobile app, selects the "Housing & Relocation" category, and chooses "PG & Hostel Discovery Walk" and "Rental Neighborhood Due-Diligence". The user specifies "Koramangala" as the target neighborhood, selects "Hindi" and "English", and chooses "Saturday Morning". The ranking engine scores available experts and ranks Kavitha Rao first (Score: 0.986) with explainability chips: "Covers all 2 requested needs", "Knows Koramangala", "4.7 rating (50 reviews)", and "Free Saturday morning". The newcomer reviews her profile, enters notes requesting a walkthrough near Christ University, and confirms the request.', { line: 360, spaceAfter: 40 });
docXml += p('• Postconditions: A new booking record is created in the database with status "requested" and payment status "unpaid".', { line: 360, spaceAfter: 120 });

docXml += p('Use Case 2 (UC-2): Local Expert Setting Up Weekly Availability and Managing Incoming Requests', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('• Primary Actor: Local Expert (Kavitha Rao)', { line: 360, spaceAfter: 40 });
docXml += p('• Preconditions: Expert is authenticated and logged into the expert role interface.', { line: 360, spaceAfter: 40 });
docXml += p('• Description: The expert opens the "Weekly Slots" tab and toggles Saturday Morning, Saturday Afternoon, and Sunday Morning on the interactive 7x3 grid, saving her schedule. When an incoming booking request arrives from Rohit Verma, the expert navigates to the "Booking Requests" tab, inspects the requested date, time slot, and newcomer notes, and taps "Accept Request". The API verifies slot availability inside a database transaction and updates the status.', { line: 360, spaceAfter: 40 });
docXml += p('• Postconditions: The booking status updates to "accepted", reserving the expert\'s time slot and enabling newcomer payment.', { line: 360, spaceAfter: 120 });

docXml += p('Use Case 3 (UC-3): Service Delivery Completion, Mock Payment Split, and Verified Review Submission', { bold: true, line: 360, spaceAfter: 60 });
docXml += p('• Primary Actors: Newcomer (Rohit Verma) and Local Expert (Kavitha Rao)', { line: 360, spaceAfter: 40 });
docXml += p('• Preconditions: Booking is in "accepted" status.', { line: 360, spaceAfter: 40 });
docXml += p('• Description: The newcomer taps "Pay Now" on the accepted booking screen. The mock payment gateway marks the booking as "paid", logging an 80% direct expert earning (₹719.20) and a 20% platform commission fee (₹179.80). On Saturday, the expert conducts the in-person PG inspection with the newcomer and subsequently taps "Mark Service Completed". With the booking in "completed" state, the newcomer accesses the verified review modal, awards 5 stars, writes feedback praising the neighborhood water supply due-diligence, and submits. The system atomically inserts the review and increments the expert\'s rating_sum and rating_count.', { line: 360, spaceAfter: 40 });
docXml += p('• Postconditions: The review is permanently bound to the booking (enforcing the 1:1 constraint), updating the expert\'s smoothed reputation score for future searches.', { line: 360, spaceAfter: 180 });

docXml += pageBreak();

// =========================================================================
// 7. GANTT CHART (Strictly following Page 12-14 Guidelines)
// =========================================================================
docXml += heading1('7. Gant Chart:');

docXml += p(
  'A Gantt chart is a project management tool that visually represents the timeline and progress of the mini-project. The project execution timeline is organized into distinct phases spanning topic selection, literature survey, system design, implementation, testing, and final documentation across a sixteen-week duration during Academic Year (2025-26).',
  { line: 360, spaceAfter: 120 }
);

docXml += tableCaption('Table 7.1: Mini-Project Task Schedule, Execution Milestones, and Dependencies');
docXml += `
<w:tbl>
  <w:tblPr>
    <w:tblW w:w="9360" w:type="dxa"/>
    <w:jc w:val="center"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="6" w:color="000000"/>
      <w:left w:val="single" w:sz="6" w:color="000000"/>
      <w:bottom w:val="single" w:sz="6" w:color="000000"/>
      <w:right w:val="single" w:sz="6" w:color="000000"/>
      <w:insideH w:val="single" w:sz="4" w:color="000000"/>
      <w:insideV w:val="single" w:sz="4" w:color="000000"/>
    </w:tblBorders>
  </w:tblPr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Task</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Start Date</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>End Date</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Duration</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t>Dependencies</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Topic Selection &amp; Problem Formulation</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Feb 1, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Feb 7, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>7 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>-</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Literature Review &amp; Background Research</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Feb 8, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Feb 21, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>14 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Topic Selection</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mini-Project Synopsis Writing &amp; Defense</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Feb 22, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mar 2, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>9 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Literature Review</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Relational Database Schema Design &amp; Seeding</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mar 3, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mar 12, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>10 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Synopsis Defense</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Backend REST API &amp; Auth Pipeline Development</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mar 13, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mar 26, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>14 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Database Design</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Matching Algorithm &amp; Bayesian Rating Engine</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mar 27, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Apr 5, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>10 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>API Development</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>React Native (Expo) Mobile Client Development</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Apr 6, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Apr 22, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>17 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Matching Engine</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>System Integration &amp; Concurrency Testing</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Apr 23, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>May 2, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>10 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Mobile Client</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Algorithm Sensitivity Evaluation &amp; Usability</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>May 3, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>May 10, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>8 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>System Integration</w:t></w:r></w:p></w:tc>
  </w:tr>
  <w:tr>
    <w:tc><w:tcPr><w:tcW w:w="3360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Final Report Writing, Codebase Review &amp; Submission</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>May 11, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>May 20, 2026</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1300" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>10 days</w:t></w:r></w:p></w:tc>
    <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>Sensitivity Testing</w:t></w:r></w:p></w:tc>
  </w:tr>
</w:tbl>
`;

docXml += pageBreak();

// =========================================================================
// 8. REFERENCES (Strictly IEEE format, 2024-2026, matching survey order)
// =========================================================================
docXml += heading1('8. References');

const references = [
  '[1] T. Ma, M. S. Bernstein, R. Johari, and N. Garg, "Balancing Producer Fairness and Efficiency via Prior-Weighted Rating System Design," in Proc. 18th Int. AAAI Conf. on Web and Social Media (ICWSM), Buffalo, NY, USA, 2024, pp. 982–994, arXiv:2207.04369.',
  '[2] Hamidah, A. S. Nugroho, D. I. Sensuse, and B. Prasetiyo, "A Location-Aware Recommendation System (LARES) Combining Rating and Geographical Similarity," Engineering, Technology & Applied Science Research, vol. 16, no. 2, pp. 32777–32785, Apr. 2026, doi: 10.48084/etasr.16104.',
  '[3] X. Zhang, G. Pan, F. Meng, and J. Tang, "What tourists seek in peer-to-peer tour experiences? A topic modeling approach of online reviews," Journal of Vacation Marketing, vol. 31, no. 1, pp. 206–222, Jan. 2025, doi: 10.1177/13567667231191502.',
  '[4] A. Khelloufi, A. Khelil, A. Naouri, A. Ben Sada, H. Ning, N. Aung, and S. Dhelim, "A Hybrid Feature and Trust-Aggregation Recommender System in the Social Internet of Things," IEEE Access, vol. 12, pp. 126460–126477, Jun. 2024, doi: 10.1109/ACCESS.2024.3411887.',
  '[5] C. Ceccarini, V. Nisi, and C. Prandi, "Exploring proximity-based recommendation criteria as a tool for information exchange and interactions between locals and tourists," Multimedia Tools and Applications, vol. 82, no. 4, pp. 5229–5252, Feb. 2023, doi: 10.1007/s11042-022-13369-y.',
  '[6] Y. Yasui, "Controlling Fake Reviews," Munich Personal RePEc Archive (MPRA), MPRA Paper No. 108177, Munich, Germany, Tech. Rep., 2024.'
];

for (const ref of references) {
  docXml += p(ref, { line: 360, spaceAfter: 100 });
}

// Section properties (Page dimensions, margins, headers/footers, titlePage flag)
// 1 inch = 1440 dxa. Page width 8.5 in = 12240 dxa, height 11 in = 15840 dxa.
docXml += `
    <w:sectPr>
      <w:headerReference w:type="default" r:id="rIdHeader1"/>
      <w:footerReference w:type="default" r:id="rIdFooter1"/>
      <w:titlePg/>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
      <w:cols w:space="720"/>
      <w:docGrid w:linePitch="360"/>
    </w:sectPr>
  </w:body>
</w:document>`;

fs.writeFileSync(path.join(wordDir, 'document.xml'), docXml, 'utf8');
console.log('Successfully wrote document.xml and supporting OpenXML files!');

// Package into .docx using PowerShell System.IO.Compression.ZipFile
const finalDocx = path.join(synopsisDir, 'Bengaluru_Newcomer_Marketplace_Synopsis.docx');
if (fs.existsSync(finalDocx)) {
  fs.unlinkSync(finalDocx);
}

const psScript = `
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory('${buildDir.replace(/'/g, "''")}', '${finalDocx.replace(/'/g, "''")}')
`;

const psPath = path.join(synopsisDir, 'zip_pack.ps1');
fs.writeFileSync(psPath, psScript, 'utf8');

try {
  execSync(`powershell -ExecutionPolicy Bypass -File "${psPath}"`, { stdio: 'inherit' });
  console.log(`\n============================================================`);
  console.log(` GENERATED DOCUMENT: ${finalDocx}`);
  console.log(` File Size: ${fs.statSync(finalDocx).size} bytes`);
  console.log(`============================================================\n`);
} catch (e) {
  console.error('Packaging failed:', e.message);
} finally {
  if (fs.existsSync(psPath)) fs.unlinkSync(psPath);
}
