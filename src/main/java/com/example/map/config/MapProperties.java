package com.example.map.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "map")
public class MapProperties {

    private Assets assets = new Assets();
    private Public publicMap = new Public();
    private VWorld vworld = new VWorld();
    private Local local = new Local();

    public Assets getAssets() { return assets; }
    public void setAssets(Assets assets) { this.assets = assets; }
    public Public getPublic() { return publicMap; }
    public void setPublic(Public publicMap) { this.publicMap = publicMap; }
    public VWorld getVworld() { return vworld; }
    public void setVworld(VWorld vworld) { this.vworld = vworld; }
    public Local getLocal() { return local; }
    public void setLocal(Local local) { this.local = local; }

    public static class Assets {
        private boolean cdnMode = false;

        public boolean isCdnMode() { return cdnMode; }
        public void setCdnMode(boolean cdnMode) { this.cdnMode = cdnMode; }
    }

    public static class Public {
        private boolean enabled = true;
        private List<PublicSource> sources = new ArrayList<>();

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public List<PublicSource> getSources() { return sources; }
        public void setSources(List<PublicSource> sources) { this.sources = sources; }
    }

    public static class PublicSource {
        private String id;
        private String label;
        private String url;
        private int minZoom = 0;
        private int maxZoom = 19;
        private String attributions;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public String getUrl() { return url; }
        public void setUrl(String url) { this.url = url; }
        public int getMinZoom() { return minZoom; }
        public void setMinZoom(int minZoom) { this.minZoom = minZoom; }
        public int getMaxZoom() { return maxZoom; }
        public void setMaxZoom(int maxZoom) { this.maxZoom = maxZoom; }
        public String getAttributions() { return attributions; }
        public void setAttributions(String attributions) { this.attributions = attributions; }
    }

    public static class VWorld {
        private boolean enabled = true;
        private String baseUrl;
        private String apiKey;
        private String domain;

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getApiKey() { return apiKey; }
        public void setApiKey(String apiKey) { this.apiKey = apiKey; }
        public String getDomain() { return domain; }
        public void setDomain(String domain) { this.domain = domain; }
    }

    public static class Local {
        private boolean enabled = true;
        private String baseDir;
        private List<Layer> layers = new ArrayList<>();

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getBaseDir() { return baseDir; }
        public void setBaseDir(String baseDir) { this.baseDir = baseDir; }
        public List<Layer> getLayers() { return layers; }
        public void setLayers(List<Layer> layers) { this.layers = layers; }
    }

    public static class Layer {
        private String name;
        private String ext = "png";
        private int minZoom = 0;
        private int maxZoom = 22;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getExt() { return ext; }
        public void setExt(String ext) { this.ext = ext; }
        public int getMinZoom() { return minZoom; }
        public void setMinZoom(int minZoom) { this.minZoom = minZoom; }
        public int getMaxZoom() { return maxZoom; }
        public void setMaxZoom(int maxZoom) { this.maxZoom = maxZoom; }
    }
}
