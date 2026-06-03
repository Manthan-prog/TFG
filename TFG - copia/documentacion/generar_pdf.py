from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
import os

PRIMARY  = HexColor("#1a237e")
ACCENT   = HexColor("#3949ab")
DARK     = HexColor("#212121")
GREY     = HexColor("#757575")

styles = {}

def register_styles():
    styles["Title"] = ParagraphStyle(
        "Title", fontName="Helvetica-Bold", fontSize=26,
        textColor=PRIMARY, alignment=TA_CENTER, spaceAfter=4 * mm,
    )
    styles["Subtitle"] = ParagraphStyle(
        "Subtitle", fontName="Helvetica", fontSize=13,
        textColor=GREY, alignment=TA_CENTER, spaceAfter=10 * mm,
    )
    styles["SectionTitle"] = ParagraphStyle(
        "SectionTitle", fontName="Helvetica-Bold", fontSize=15,
        textColor=PRIMARY, spaceBefore=8 * mm, spaceAfter=4 * mm,
    )
    styles["SubSection"] = ParagraphStyle(
        "SubSection", fontName="Helvetica-Bold", fontSize=12,
        textColor=ACCENT, spaceBefore=5 * mm, spaceAfter=3 * mm,
    )
    styles["Body"] = ParagraphStyle(
        "Body", fontName="Helvetica", fontSize=10.5,
        textColor=DARK, alignment=TA_JUSTIFY, spaceAfter=5 * mm, leading=15,
    )
    styles["Bullet"] = ParagraphStyle(
        "Bullet", fontName="Helvetica", fontSize=10,
        textColor=DARK, leftIndent=10 * mm, bulletIndent=5 * mm,
        spaceAfter=2 * mm, leading=14,
    )

register_styles()

def section_line():
    return HRFlowable(
        width="100%", thickness=1.5, color=PRIMARY,
        spaceBefore=2 * mm, spaceAfter=5 * mm,
    )

def bullet(text):
    return Paragraph(f"•  {text}", styles["Bullet"])

def build_document():
    output_path = os.path.join(
        os.path.dirname(os.path.abspath(__file__)),
        "documentacion",
        "TFG_Propuesta_Spotymar.pdf"
    )

    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    doc = SimpleDocTemplate(
        output_path, pagesize=A4,
        topMargin=22 * mm, bottomMargin=22 * mm,
        leftMargin=25 * mm, rightMargin=25 * mm,
    )

    story = []

    story.append(Spacer(1, 35 * mm))
    story.append(Paragraph("TFG Propuesta de Proyecto", styles["Subtitle"]))
    story.append(Spacer(1, 6 * mm))
    story.append(Paragraph("Spotymar", styles["Title"]))
    story.append(section_line())
    story.append(Paragraph(
        "Servicio Web de Gestion de Canciones Favoritas",
        styles["Subtitle"],
    ))
    story.append(Spacer(1, 14 * mm))
    story.append(Paragraph(
        "Este documento presenta la propuesta inicial del Trabajo de Fin de Grado. "
        "Se describe la idea del proyecto, el modelo de dominio y las tecnologias "
        "que se utilizaran para su desarrollo.",
        styles["Body"],
    ))
    story.append(Spacer(1, 8 * mm))

    # 1. IDEA DEL PROYECTO
    story.append(Paragraph("1. Idea del Proyecto", styles["SectionTitle"]))
    story.append(section_line())

    story.append(Paragraph(
        "<b>Spotymar</b> es un servicio web que permite a los usuarios registrar cuentas, "
        "explorar un catalogo de canciones y marcar aquellas que prefieran como favoritas. "
        "El objetivo es disenar e implementar una aplicacion web completa, desde la capa de "
        "presentacion hasta el despliegue en produccion, aplicando buenas practicas de desarrollo.",
        styles["Body"],
    ))
    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph("Funcionalidades principales:", styles["SubSection"]))
    story.append(bullet("Registro e inicio de sesion de usuarios mediante autenticacion basada en sesion."))
    story.append(bullet("Exploracion y busqueda de canciones por titulo, artista o genero."))
    story.append(bullet("Marcar y desmarcar canciones como favoritas."))
    story.append(bullet("Creacion de listas de reproduccion personalizadas."))
    story.append(bullet("Consulta de detalles de cada canción como artista, album, genero y duracion."))
    story.append(bullet("Panel de administracion para gestionar canciones y usuarios."))

    story.append(Spacer(1, 8 * mm))

    # 2. MODELO DE DOMINIO
    story.append(Paragraph("2. Modelo de Dominio", styles["SectionTitle"]))
    story.append(section_line())

    story.append(Paragraph(
        "El modelo de dominio describe los conceptos principales con los que trabaja el sistema "
        "y como se relacionan entre si. Se han identificado cuatro entidades fundamentales.",
        styles["Body"],
    ))
    story.append(Spacer(1, 4 * mm))

    story.append(Paragraph("Entidades", styles["SubSection"]))

    story.append(Paragraph(
        "<b>Usuario.</b> Representa a cualquier persona registrada en la plataforma. "
        "Cada usuario tiene un nombre, un correo electronico, una contraseña protegida y un rol "
        "que puede ser usuario normal o administrador. Ademas se registra la fecha en la que se creo la cuenta.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "<b>Cancion.</b> Representa una pieza musical dentro del catalogo. Cada cancion tiene un "
        "titulo, un artista, un album, un genero musical y una duracion expresada en segundos. "
        "Tambien se registra la fecha en la que fue añadida al sistema.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "<b>Favorito.</b> Representa la relacion entre un usuario y una cancion que este ha "
        "marcado como favorita. Guarda la referencia a ambos y la fecha en la que se realizo la accion.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "<b>Lista de Reproduccion.</b> Es una coleccion de canciones creada por un usuario con "
        "un nombre personalizado. Cada lista pertenece a un usuario y puede contener multiples canciones.",
        styles["Body"],
    ))

    story.append(Spacer(1, 4 * mm))

    story.append(Paragraph("Relaciones entre entidades", styles["SubSection"]))

    story.append(Paragraph(
        "Las entidades se relacionan de la siguiente manera: un usuario puede marcar muchas canciones "
        "como favoritas, y una misma cancion puede ser favorita de muchos usuarios. Esto constituye "
        "una relacion de muchos a muchos que se materializa a traves de la entidad Favorito.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "Por otro lado, un usuario puede crear varias listas de reproduccion, y cada lista puede "
        "contener varias canciones. A su vez, una misma cancion puede aparecer en multiples listas "
        "de distintos usuarios. Esta relacion tambien es de muchos a muchos.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "En resumen, el usuario es la entidad central del modelo, ya que es quien interactua con "
        "las canciones a traves de favoritos y listas de reproduccion.",
        styles["Body"],
    ))

    story.append(Spacer(1, 4 * mm))

    story.append(Paragraph("Datos que almacena cada entidad", styles["SubSection"]))

    story.append(Paragraph(
        "La entidad <b>Usuario</b> almacena su identificador unico, nombre de usuario, correo "
        "electronico, contraseña cifrada, rol y fecha de registro. La entidad <b>Cancion</b> "
        "almacena su identificador, titulo, artista, album, genero, duracion y fecha de alta. "
        "La entidad <b>Favorito</b> almacena el identificador del usuario, el identificador de "
        "la cancion y la fecha. La entidad <b>Lista de Reproduccion</b> almacena su identificador, "
        "el identificador del usuario que la creo, su nombre y la fecha de creacion. Finalmente, "
        "existe una tabla intermedia que relaciona las listas con las canciones que contienen.",
        styles["Body"],
    ))

    story.append(Spacer(1, 8 * mm))

    # 3. TECNOLOGIAS
    story.append(Paragraph("3. Tecnologias", styles["SectionTitle"]))
    story.append(section_line())

    story.append(Paragraph(
        "Para el desarrollo de Spotymar se ha seleccionado un conjunto de tecnologias ampliamente "
        "utilizadas en la industria, priorizando la simplicidad y el caracter educativo del proyecto.",
        styles["Body"],
    ))
    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph("Frontend", styles["SubSection"]))
    story.append(Paragraph(
        "La interfaz de usuario se construira con <b>HTML5</b> para la estructura de las paginas, "
        "<b>CSS3</b> para los estilos y el disenio visual, y <b>JavaScript</b> para la logica del "
        "lado del cliente, las peticiones al servidor y la interactividad. No se utilizara ningun "
        "framework frontend, optando por tecnologias nativas para mantener el proyecto ligero y "
        "centrado en los fundamentos del desarrollo web.",
        styles["Body"],
    ))
    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph("Backend", styles["SubSection"]))
    story.append(Paragraph(
        "El servidor se desarrollara con <b>FastAPI</b>, un framework moderno de Python que permite "
        "construir APIs de forma rapida y eficiente. FastAPI genera de forma automatica la documentacion "
        "de la API, lo cual facilita las pruebas y el desarrollo. Se utilizara <b>Pydantic</b> para la "
        "validacion de los datos y <b>SQLAlchemy</b> como intermediario entre la aplicacion y la base "
        "de datos.",
        styles["Body"],
    ))
    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph("Base de datos", styles["SubSection"]))
    story.append(Paragraph(
        "La persistencia de datos se gestionara con <b>MySQL</b>, un sistema de base de datos relacional "
        "ampliamente utilizado y robusto. MySQL almacenara toda la informacion del sistema: usuarios, "
        "canciones, favoritos y listas de reproduccion.",
        styles["Body"],
    ))
    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph("Despliegue", styles["SubSection"]))
    story.append(Paragraph(
        "Para poner la aplicacion en produccion se utilizara <b>Nginx</b> como servidor web inverso, "
        "que recibira las peticiones de los clientes y las dirigira al backend. La aplicacion FastAPI "
        "se ejecutara con <b>Uvicorn</b>, un servidor optimizado para aplicaciones Python modernas. "
        "Todo ello se desplegara en una maquina virtual o servidor dedicado.",
        styles["Body"],
    ))
    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph("Como funciona el conjunto", styles["SubSection"]))
    story.append(Paragraph(
        "Cuando un usuario accede a Spotymar desde su navegador, la peticion llega primero a Nginx. "
        "Si se trata de una pagina estatica, Nginx la sirve directamente. Si se trata de una peticion "
        "a la API, Nginx la reenvia a FastAPI. El backend procesa la peticion, consulta o modifica "
        "los datos en MySQL cuando es necesario, y devuelve una respuesta que llega de vuelta al "
        "usuario a traves de Nginx. De esta forma, cada tecnologia cumple un rol claro y el sistema "
        "resulta escalable y facil de mantener.",
        styles["Body"],
    ))

    doc.build(story)
    print(f"PDF generado: {output_path}")

if __name__ == "__main__":
    build_document()
