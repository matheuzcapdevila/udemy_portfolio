"""Baixa as capas (480x270) dos 20 cursos da Udemy para a pasta "capas".

Uso: python baixar_capas.py
Precisa apenas do Python 3, sem instalar nada.
"""
import sys
import time
import urllib.request
from pathlib import Path

BASE = "https://img-c.udemycdn.com/course/480x270/"
PASTA = Path(__file__).resolve().parent / "capas"

# nome do arquivo salvo -> arquivo no servidor da Udemy
CAPAS = {
    "01-formacao-claude-code": "6930061_89a4_5.jpg",
    "02-full-stack-dotnet-angular": "2140034_bbce_3.jpg",
    "03-ai-engineer-agentic-track": "6566789_2e8a_10.jpg",
    "04-formacao-engenharia-de-dados": "2371246_90eb_18.jpg",
    "05-aws-solutions-architect-associate": "2196488_8fc7_10.jpg",
    "06-curso-web-moderno-javascript": "1465244_ed1a_3.jpg",
    "07-simulados-aws-cloud-practitioner": "3142170_19fd_4.jpg",
    "08-power-bi-completo": "1995622_8cbf_3.jpg",
    "09-simulados-azure-dp-900": "4755172_31f1.jpg",
    "10-simulados-azure-az-900": "3839806_9e39_4.jpg",
    "11-aws-data-analytics-specialty": "2253706_e6ff_10.jpg",
    "12-excel-completo": "566284_7465_2.jpg",
    "13-aws-cloud-practitioner": "2947090_42b6_4.jpg",
    "14-macros-vba-excel": "818104_dc24_7.jpg",
    "15-python-mega-course": "692188_9da7_39.jpg",
    "16-it-service-management": "3593264_d7a8_3.jpg",
    "17-banco-de-dados-sql": "4181824_b366_5.jpg",
    "18-windows-server-2016": "1286330_6d85_2.jpg",
    "19-cisco-ccna-200-301": "1203374_6d6f_3.jpg",
    "20-simulados-aws-solutions-architect": "2597160_2ac8_6.jpg",
}


def baixar(url: str, destino: Path) -> None:
    pedido = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(pedido, timeout=30) as resposta:
        tipo = resposta.headers.get_content_type()
        if not tipo.startswith("image/"):
            raise ValueError(f"resposta não é imagem ({tipo})")
        dados = resposta.read()
    destino.write_bytes(dados)


def main() -> int:
    PASTA.mkdir(exist_ok=True)
    falhas = 0
    for nome, arquivo in CAPAS.items():
        destino = PASTA / f"{nome}.jpg"
        if destino.exists():
            print(f"já existe  {destino.name}")
            continue
        try:
            baixar(BASE + arquivo, destino)
            print(f"baixada    {destino.name}")
        except (OSError, ValueError) as erro:
            falhas += 1
            print(f"FALHOU     {destino.name}: {erro}")
        time.sleep(0.3)
    print(f"\n{len(CAPAS) - falhas} de {len(CAPAS)} capas em {PASTA}")
    return 1 if falhas else 0


if __name__ == "__main__":
    sys.exit(main())
