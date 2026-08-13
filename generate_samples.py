"""
Script to generate sample plant leaf images for the Web UI scanner.
"""

import os
from PIL import Image, ImageDraw, ImageFilter

os.makedirs("static/samples", exist_ok=True)


def create_leaf_image(filename: str, color: str, spot_color: str, pattern: str):
    img = Image.new("RGB", (400, 400), (245, 247, 248))
    draw = ImageDraw.Draw(img)

    # Draw leaf body outline
    draw.ellipse([80, 50, 320, 350], fill=color, outline=(20, 80, 30), width=4)
    # Leaf stem & main vein
    draw.line([200, 350, 200, 50], fill=(20, 90, 30), width=6)
    # Side veins
    draw.line([200, 120, 100, 80], fill=(20, 90, 30), width=3)
    draw.line([200, 180, 85, 150], fill=(20, 90, 30), width=3)
    draw.line([200, 240, 110, 230], fill=(20, 90, 30), width=3)
    draw.line([200, 120, 300, 80], fill=(20, 90, 30), width=3)
    draw.line([200, 180, 315, 150], fill=(20, 90, 30), width=3)
    draw.line([200, 240, 290, 230], fill=(20, 90, 30), width=3)

    if pattern == "target_rings":
        # Concentric brown spots (potato blight)
        draw.ellipse([140, 120, 210, 190], fill=spot_color, outline=(230, 190, 40), width=4)
        draw.ellipse([160, 140, 190, 170], fill=(60, 30, 10))
        draw.ellipse([230, 210, 280, 260], fill=spot_color, outline=(230, 190, 40), width=3)

    elif pattern == "velvet_spots":
        # Olive green / yellow mold spots
        draw.ellipse([110, 100, 180, 160], fill=(210, 220, 50), outline=spot_color, width=3)
        draw.ellipse([220, 160, 290, 230], fill=(210, 220, 50), outline=spot_color, width=3)
        draw.ellipse([130, 220, 190, 270], fill=spot_color)

    elif pattern == "spindle_lesions":
        # Spindle diamond spots (rice blast)
        draw.polygon([(170, 110), (210, 140), (170, 170), (130, 140)], fill=spot_color, outline=(180, 30, 20), width=3)
        draw.polygon([(230, 190), (270, 210), (230, 230), (190, 210)], fill=spot_color, outline=(180, 30, 20), width=3)

    img.save(f"static/samples/{filename}")
    print(f"Generated sample image: static/samples/{filename}")


if __name__ == "__main__":
    create_leaf_image("potato_early_blight.png", "#4CAF50", "#795548", "target_rings")
    create_leaf_image("tomato_leaf_mold.png", "#66BB6A", "#33691E", "velvet_spots")
    create_leaf_image("rice_blast.png", "#81C784", "#B71C1C", "spindle_lesions")
    create_leaf_image("healthy_leaf.png", "#2E7D32", "#2E7D32", "none")
