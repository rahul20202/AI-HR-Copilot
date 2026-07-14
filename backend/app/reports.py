import csv
from io import BytesIO
from openpyxl import Workbook
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def generate_pdf_report(candidate_data: dict) -> bytes:
    """Generates a professional candidate evaluation report PDF using ReportLab."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#4f46e5'),
        spaceAfter=15
    )
    section_style = ParagraphStyle(
        'DocSection',
        parent=styles['Heading2'],
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#1e1b4b'),
        spaceBefore=10,
        spaceAfter=8
    )
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['BodyText'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#374151')
    )
    
    story = []
    
    # Title Block
    story.append(Paragraph(f"AI HR Copilot | Candidate evaluation report", title_style))
    story.append(Spacer(1, 10))
    
    # Candidate Summary
    story.append(Paragraph("1. Profile Summary", section_style))
    details = [
        [Paragraph(f"<b>Name:</b> {candidate_data.get('name')}", body_style), Paragraph(f"<b>Overall ATS Score:</b> {candidate_data.get('ats_score')}%", body_style)],
        [Paragraph(f"<b>Email:</b> {candidate_data.get('email')}", body_style), Paragraph(f"<b>Recommendation:</b> {candidate_data.get('recommendation')}", body_style)],
        [Paragraph(f"<b>Phone:</b> {candidate_data.get('phone')}", body_style), Paragraph(f"<b>Location:</b> {candidate_data.get('location')}", body_style)]
    ]
    t = Table(details, colWidths=[240, 240])
    t.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t)
    story.append(Spacer(1, 10))
    
    # Recommendation Reasoning
    story.append(Paragraph("2. Agent Screening Logic & Verdict", section_style))
    story.append(Paragraph(candidate_data.get("recommendation_reason", "No reason provided."), body_style))
    story.append(Spacer(1, 10))
    
    # Core Skills
    story.append(Paragraph("3. Mapped Skills Keywords", section_style))
    skills = candidate_data.get("skills", [])
    story.append(Paragraph(f"<b>Extracted Skills:</b> {', '.join(skills)}", body_style))
    story.append(Spacer(1, 15))
    
    # Interview Prep Questions
    story.append(Paragraph("4. Suggested Interview Questions", section_style))
    questions = candidate_data.get("interview_questions", [])
    if isinstance(questions, list) and len(questions) > 0:
        for idx, q in enumerate(questions):
            story.append(Paragraph(f"<b>Q{idx+1} [{q.get('level')} difficulty]:</b> {q.get('q')}", body_style))
            story.append(Spacer(1, 4))
            story.append(Paragraph(f"<i>Answering key:</i> {q.get('answer')}", body_style))
            story.append(Spacer(1, 8))
    else:
        story.append(Paragraph("No tailored interview questions generated.", body_style))
        
    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes

def generate_excel_report(candidates: list) -> bytes:
    """Generates an Excel workbook containing evaluation logs using openpyxl."""
    wb = Workbook()
    ws = wb.active
    ws.title = "Candidate Match rankings"
    
    headers = ["Name", "Email", "Phone", "Location", "ATS Score", "AI Verdict", "Uploaded At"]
    ws.append(headers)
    
    for c in candidates:
        ws.append([
            c.get("name"),
            c.get("email"),
            c.get("phone"),
            c.get("location"),
            f"{c.get('ats_score')}%",
            c.get("recommendation"),
            c.get("uploaded_at").strftime("%Y-%m-%d %H:%M") if hasattr(c.get("uploaded_at"), "strftime") else str(c.get("uploaded_at"))
        ])
        
    buffer = BytesIO()
    wb.save(buffer)
    xlsx_bytes = buffer.getvalue()
    buffer.close()
    return xlsx_bytes

def generate_csv_report(candidates: list) -> bytes:
    """Generates a CSV formatted report byte array."""
    buffer = BytesIO()
    writer = csv.writer(buffer)
    writer.writerow(["Name", "Email", "Phone", "Location", "ATS Score", "Recommendation"])
    for c in candidates:
        writer.writerow([
            c.get("name"),
            c.get("email"),
            c.get("phone"),
            c.get("location"),
            c.get("ats_score"),
            c.get("recommendation")
        ])
    return buffer.getvalue()
