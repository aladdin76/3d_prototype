package com.example.map.controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.map.config.MapProperties;

@Controller
public class MapController {

    private final MapProperties props;

    public MapController(MapProperties props) {
        this.props = props;
    }

    @GetMapping({"/", "/map"})
    public String map(Model model) {
        model.addAttribute("vworldEnabled", props.getVworld().isEnabled()
                && props.getVworld().getApiKey() != null
                && !props.getVworld().getApiKey().isBlank());
        model.addAttribute("localEnabled", props.getLocal().isEnabled());
        model.addAttribute("cdnMode", props.getAssets().isCdnMode());
        return "map";
    }

    /**
     * UI 가 호출하는 베이스맵 메타데이터.
     * 키 노출 없이 layer 목록과 줌 범위만 내려준다.
     */
    @RestController
    @RequestMapping("/api/basemaps")
    public static class BasemapsApi {
        private final MapProperties props;

        public BasemapsApi(MapProperties props) {
            this.props = props;
        }

        @GetMapping
        public Map<String, Object> list() {
            List<Map<String, Object>> sources = new java.util.ArrayList<>();

            if (props.getPublic().isEnabled()) {
                for (var p : props.getPublic().getSources()) {
                    if (p.getUrl() == null || p.getUrl().isBlank()) continue;
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", "public_" + p.getId());
                    m.put("label", p.getLabel() != null ? p.getLabel() : p.getId());
                    m.put("kind", "public");
                    m.put("url", p.getUrl());
                    m.put("minZoom", p.getMinZoom());
                    m.put("maxZoom", p.getMaxZoom());
                    if (p.getAttributions() != null) m.put("attributions", p.getAttributions());
                    sources.add(m);
                }
            }

            if (props.getVworld().isEnabled()
                    && props.getVworld().getApiKey() != null
                    && !props.getVworld().getApiKey().isBlank()) {
                for (String layer : List.of("Base", "Satellite", "Hybrid", "gray", "midnight")) {
                    String ext = "Satellite".equalsIgnoreCase(layer) ? "jpeg" : "png";
                    sources.add(Map.of(
                            "id", "vworld_" + layer,
                            "label", "VWorld " + layer,
                            "kind", "vworld",
                            "url", "/tiles/vworld/" + layer + "/{z}/{y}/{x}." + ext,
                            "minZoom", 0,
                            "maxZoom", 19
                    ));
                }
            }

            if (props.getLocal().isEnabled()) {
                sources.addAll(props.getLocal().getLayers().stream().map(l -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", "local_" + l.getName());
                    m.put("label", "Local " + l.getName());
                    m.put("kind", "local");
                    m.put("url", "/tiles/local/" + l.getName() + "/{z}/{x}/{y}." + l.getExt());
                    m.put("minZoom", l.getMinZoom());
                    m.put("maxZoom", l.getMaxZoom());
                    return m;
                }).collect(Collectors.toList()));
            }

            return Map.of("sources", sources);
        }
    }
}
