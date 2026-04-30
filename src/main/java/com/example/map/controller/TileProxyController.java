package com.example.map.controller;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import com.example.map.config.MapProperties;

@RestController
@RequestMapping("/tiles")
public class TileProxyController {

    private static final Logger log = LoggerFactory.getLogger(TileProxyController.class);

    private static final Set<String> ALLOWED_VWORLD_LAYERS =
            Set.of("Base", "Satellite", "Hybrid", "gray", "midnight");
    private static final Set<String> ALLOWED_EXT =
            Set.of("png", "jpg", "jpeg");

    private final MapProperties props;
    private final RestTemplate rest;

    public TileProxyController(MapProperties props, RestTemplate rest) {
        this.props = props;
        this.rest = rest;
    }

    /**
     * VWorld WMTS 프록시.
     *  실제 호출:  {base}/{key}/{layer}/{z}/{y}/{x}.{ext}
     *  도메인 등록 정책 때문에 Referer 헤더를 주입한다.
     */
    @GetMapping(value = "/vworld/{layer}/{z}/{y}/{x}.{ext}")
    public ResponseEntity<byte[]> vworld(@PathVariable String layer,
                                         @PathVariable int z,
                                         @PathVariable int y,
                                         @PathVariable int x,
                                         @PathVariable String ext) {
        var v = props.getVworld();
        if (!v.isEnabled() || v.getApiKey() == null || v.getApiKey().isBlank()) {
            return ResponseEntity.notFound().build();
        }
        if (!ALLOWED_VWORLD_LAYERS.contains(layer) || !ALLOWED_EXT.contains(ext.toLowerCase())) {
            return ResponseEntity.badRequest().build();
        }

        String url = String.format("%s/%s/%s/%d/%d/%d.%s",
                v.getBaseUrl(), v.getApiKey(), layer, z, y, x, ext);

        try {
            HttpHeaders req = new HttpHeaders();
            if (v.getDomain() != null && !v.getDomain().isBlank()) {
                req.set(HttpHeaders.REFERER, v.getDomain());
            }
            ResponseEntity<byte[]> resp = rest.exchange(
                    URI.create(url),
                    org.springframework.http.HttpMethod.GET,
                    new org.springframework.http.HttpEntity<>(req),
                    byte[].class);

            HttpHeaders out = new HttpHeaders();
            MediaType mt = "jpeg".equalsIgnoreCase(ext) || "jpg".equalsIgnoreCase(ext)
                    ? MediaType.IMAGE_JPEG : MediaType.IMAGE_PNG;
            out.setContentType(mt);
            out.setCacheControl("public, max-age=86400");
            return new ResponseEntity<>(resp.getBody(), out, resp.getStatusCode());
        } catch (Exception e) {
            log.warn("VWorld tile fetch failed: {} ({})", url, e.getMessage());
            return ResponseEntity.status(502).build();
        }
    }

    /**
     * 자체 항공영상 XYZ 디스크 서빙.
     *  파일 위치:  {base-dir}/{layer}/{z}/{x}/{y}.{ext}
     */
    @GetMapping(value = "/local/{layer}/{z}/{x}/{y}.{ext}")
    public ResponseEntity<byte[]> local(@PathVariable String layer,
                                        @PathVariable int z,
                                        @PathVariable int x,
                                        @PathVariable int y,
                                        @PathVariable String ext) throws IOException {
        var l = props.getLocal();
        if (!l.isEnabled() || l.getBaseDir() == null || l.getBaseDir().isBlank()) {
            return ResponseEntity.notFound().build();
        }
        if (layer.contains("..") || layer.contains("/") || layer.contains("\\")) {
            return ResponseEntity.badRequest().build();
        }
        if (!ALLOWED_EXT.contains(ext.toLowerCase())) {
            return ResponseEntity.badRequest().build();
        }

        Path root = Path.of(l.getBaseDir()).toAbsolutePath().normalize();
        Path tile = root.resolve(layer)
                        .resolve(Integer.toString(z))
                        .resolve(Integer.toString(x))
                        .resolve(y + "." + ext)
                        .normalize();

        // path traversal 방어
        if (!tile.startsWith(root)) {
            return ResponseEntity.badRequest().build();
        }
        if (!Files.isReadable(tile)) {
            return ResponseEntity.notFound().build();
        }

        byte[] body = Files.readAllBytes(tile);
        HttpHeaders out = new HttpHeaders();
        MediaType mt = "jpeg".equalsIgnoreCase(ext) || "jpg".equalsIgnoreCase(ext)
                ? MediaType.IMAGE_JPEG : MediaType.IMAGE_PNG;
        out.setContentType(mt);
        out.setCacheControl("public, max-age=86400");
        return new ResponseEntity<>(body, out, org.springframework.http.HttpStatus.OK);
    }
}
