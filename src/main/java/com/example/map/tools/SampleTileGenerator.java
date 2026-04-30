package com.example.map.tools;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.nio.file.Files;
import java.nio.file.Path;

import javax.imageio.ImageIO;

/**
 * 오프라인 테스트용 합성 XYZ 타일 생성기.
 * 출력 구조:  {outDir}/{z}/{x}/{y}.png   (TileProxyController.local 가 읽는 형식)
 *
 *  실행 (Gradle):
 *    ./gradlew generateSampleTiles                       # 기본: C:/tiles/sample, zoom 0..6
 *    ./gradlew generateSampleTiles -Pout=D:/t -Pzoom=8   # 경로/최대 줌 오버라이드
 */
public final class SampleTileGenerator {

    private static final int TILE = 256;

    public static void main(String[] args) throws Exception {
        Path outDir  = Path.of(args.length > 0 ? args[0] : "C:/tiles/sample");
        int  maxZ    = args.length > 1 ? Integer.parseInt(args[1]) : 6;

        if (maxZ < 0 || maxZ > 10) {
            throw new IllegalArgumentException("maxZoom must be 0..10 (z=10 already produces 1.4M tiles)");
        }

        Files.createDirectories(outDir);
        long total = 0, t0 = System.currentTimeMillis();

        for (int z = 0; z <= maxZ; z++) {
            int n = 1 << z;
            for (int x = 0; x < n; x++) {
                Path xDir = outDir.resolve(Integer.toString(z)).resolve(Integer.toString(x));
                Files.createDirectories(xDir);
                for (int y = 0; y < n; y++) {
                    BufferedImage img = render(z, x, y);
                    ImageIO.write(img, "png", xDir.resolve(y + ".png").toFile());
                    total++;
                }
            }
            System.out.printf("z=%d done (%d tiles, total=%d, %.1fs)%n",
                    z, n * n, total, (System.currentTimeMillis() - t0) / 1000.0);
        }

        System.out.printf("complete -> %s  (%d tiles)%n", outDir.toAbsolutePath(), total);
    }

    private static BufferedImage render(int z, int x, int y) {
        BufferedImage img = new BufferedImage(TILE, TILE, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);

            // 좌표 기반 hue 로 패치워크 효과 → 인접 타일 경계가 즉시 보임
            float hue = (float) Math.floorMod(x * 7 + y * 13 + z * 31, 360) / 360f;
            g.setColor(Color.getHSBColor(hue, 0.18f, 0.97f));
            g.fillRect(0, 0, TILE, TILE);

            // 테두리
            g.setColor(new Color(70, 70, 70));
            g.setStroke(new BasicStroke(2f));
            g.drawRect(0, 0, TILE - 1, TILE - 1);

            // 중앙 십자선
            g.setColor(new Color(0, 0, 0, 60));
            g.setStroke(new BasicStroke(1f));
            g.drawLine(TILE / 2, 0, TILE / 2, TILE);
            g.drawLine(0, TILE / 2, TILE, TILE / 2);

            // 라벨
            g.setColor(new Color(20, 20, 20));
            g.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 18));
            g.drawString("z = " + z, 14, 28);
            g.drawString("x = " + x, 14, 52);
            g.drawString("y = " + y, 14, 76);
        } finally {
            g.dispose();
        }
        return img;
    }
}
