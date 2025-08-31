import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import ChartViewer from "@/components/Charts/ChartViewer";
import { DownloadIcon, RefreshCwIcon, ExpandIcon } from "lucide-react";

export default function Analytics() {
  const [selectedFile, setSelectedFile] = useState<string>("");
  const [selectedChartType, setSelectedChartType] = useState<string>("");
  const [selectedXAxis, setSelectedXAxis] = useState<string>("");
  const [selectedYAxis, setSelectedYAxis] = useState<string>("");
  const [chartTitle, setChartTitle] = useState<string>("");
  const [generatedChart, setGeneratedChart] = useState<any>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: allFiles = [] } = useQuery({
    queryKey: ["/api/files"],
  });

  const { data: chartTypes = [] } = useQuery({
    queryKey: ["/api/charts/types"],
  });

  const { data: recentCharts = [] } = useQuery({
    queryKey: ["/api/charts"],
  });

  const generateChartMutation = useMutation({
    mutationFn: async (chartData: any) => {
      const response = await apiRequest("POST", "/api/charts", chartData);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedChart(data.chart);
      toast({
        title: "Chart Generated",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/charts"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Chart Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const selectedFileData = Array.isArray(allFiles) ? allFiles.find((file: any) => file.id === selectedFile) : null;

  const handleGenerateChart = () => {
    if (!selectedFile || !selectedChartType || !selectedXAxis || !selectedYAxis) {
      toast({
        title: "Missing Information",
        description: "Please select all required fields",
        variant: "destructive",
      });
      return;
    }

    generateChartMutation.mutate({
      fileId: selectedFile,
      chartType: selectedChartType,
      xAxis: selectedXAxis,
      yAxis: selectedYAxis,
      title: chartTitle || `${selectedYAxis} by ${selectedXAxis}`,
    });
  };

  const handleReset = () => {
    setSelectedFile("");
    setSelectedChartType("");
    setSelectedXAxis("");
    setSelectedYAxis("");
    setChartTitle("");
    setGeneratedChart(null);
  };

  const downloadChartMutation = useMutation({
    mutationFn: async (format: 'png' | 'pdf') => {
      if (!generatedChart) throw new Error('No chart to download');
      
      const response = await apiRequest("POST", `/api/charts/${generatedChart.id}/download`, { format });
      return response.blob();
    },
    onSuccess: (blob, format) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${generatedChart.title}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download Complete",
        description: `Chart downloaded as ${format.toUpperCase()}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Download Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const exportChart = (format: 'png' | 'pdf') => {
    downloadChartMutation.mutate(format);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <Header 
          title="Data Analytics & Visualization" 
          subtitle="Create interactive charts and analyze your data with powerful visualization tools"
        />
        
        <div className="p-6 max-w-7xl mx-auto">
          {/* File Selection and Controls */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* File Selection */}
                <div>
                  <Label htmlFor="file-select">Select File</Label>
                  <Select value={selectedFile} onValueChange={setSelectedFile}>
                    <SelectTrigger id="file-select">
                      <SelectValue placeholder="Choose a file" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.isArray(allFiles) && allFiles.map((file: any) => (
                        <SelectItem key={file.id} value={file.id}>
                          {file.originalName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Chart Type Selection */}
                <div>
                  <Label htmlFor="chart-type">Chart Type</Label>
                  <Select value={selectedChartType} onValueChange={setSelectedChartType}>
                    <SelectTrigger id="chart-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.isArray(chartTypes) && chartTypes.map((type: any) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* X-Axis Selection */}
                <div>
                  <Label htmlFor="x-axis">X-Axis</Label>
                  <Select value={selectedXAxis} onValueChange={setSelectedXAxis}>
                    <SelectTrigger id="x-axis">
                      <SelectValue placeholder="Select X-axis" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.isArray(selectedFileData?.columnHeaders) && selectedFileData.columnHeaders.map((header: string, index: number) => (
                        <SelectItem key={index} value={header}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Y-Axis Selection */}
                <div>
                  <Label htmlFor="y-axis">Y-Axis</Label>
                  <Select value={selectedYAxis} onValueChange={setSelectedYAxis}>
                    <SelectTrigger id="y-axis">
                      <SelectValue placeholder="Select Y-axis" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.isArray(selectedFileData?.columnHeaders) && selectedFileData.columnHeaders.map((header: string, index: number) => (
                        <SelectItem key={index} value={header}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Chart Title */}
                <div>
                  <Label htmlFor="chart-title">Chart Title (Optional)</Label>
                  <Input
                    id="chart-title"
                    value={chartTitle}
                    onChange={(e) => setChartTitle(e.target.value)}
                    placeholder="Enter chart title"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center mt-6">
                <div className="flex space-x-3">
                  <Button 
                    onClick={handleGenerateChart}
                    disabled={generateChartMutation.isPending}
                    className="bg-primary hover:bg-blue-700"
                  >
                    {generateChartMutation.isPending ? "Generating..." : "Generate Chart"}
                  </Button>
                  <Button variant="secondary" onClick={handleReset}>
                    <RefreshCwIcon className="mr-2 h-4 w-4" />
                    Reset
                  </Button>
                </div>
                {generatedChart && (
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      onClick={() => exportChart('png')}
                      className="text-green-600 border-green-600 hover:bg-green-50"
                    >
                      <DownloadIcon className="mr-2 h-4 w-4" />
                      PNG
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => exportChart('pdf')}
                      className="text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <DownloadIcon className="mr-2 h-4 w-4" />
                      PDF
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chart Display Area */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>
                  {generatedChart ? generatedChart.title : "Chart Preview"}
                </CardTitle>
                <Button variant="ghost" size="icon">
                  <ExpandIcon className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {generatedChart ? (
                <ChartViewer 
                  chartData={generatedChart.chartData}
                  chartType={generatedChart.chartType}
                  title={generatedChart.title}
                />
              ) : (
                <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                  <div className="text-center">
                    <div className="text-6xl text-gray-400 mb-4">📊</div>
                    <p className="text-gray-500 font-medium">Interactive Chart Will Appear Here</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Select your data parameters and click "Generate Chart"
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chart History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Charts</CardTitle>
            </CardHeader>
            <CardContent>
              {Array.isArray(recentCharts) && recentCharts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentCharts.map((chart: any) => (
                    <div 
                      key={chart.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => setGeneratedChart(chart)}
                    >
                      <div className="h-32 bg-gradient-to-r from-primary to-secondary rounded-lg mb-3 flex items-center justify-center">
                        <div className="text-white text-2xl">📊</div>
                      </div>
                      <h4 className="font-medium text-gray-900 mb-1">{chart.title}</h4>
                      <p className="text-sm text-gray-500 mb-3">
                        {chart.chartType.charAt(0).toUpperCase() + chart.chartType.slice(1)} Chart • 
                        Created {new Date(chart.createdAt).toLocaleDateString()}
                      </p>
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGeneratedChart(chart);
                          }}
                        >
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            exportChart('png');
                          }}
                        >
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No charts created yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
